import json
import os
from functools import lru_cache
from pathlib import Path
from fastapi import APIRouter, File, HTTPException, UploadFile
from datos import conexion, sesion
from esquemas import Prediccion, ResultadoPrediccion, Transcripcion

rutas_motores = APIRouter()


FORMATO_MANO = "mano_muneca_escala_maxima"


def directorio_modelo(version):
    raiz = os.getenv("COPILOTO_MODELOS")
    if not raiz or Path(version).name != version or version in (".", ".."):
        raise HTTPException(503, "Configure el directorio y la versión del modelo")
    base = Path(raiz).resolve()
    carpeta = (base / version).resolve()
    if carpeta.parent != base:
        raise HTTPException(503, "Directorio de modelo inválido")
    if not (carpeta / "etiquetas.json").is_file():
        raise HTTPException(503, "Falta etiquetas.json con las clases en orden de entrenamiento")
    if not any((carpeta / archivo).is_file() for archivo in ("modelo.onnx", "modelo.keras")):
        raise HTTPException(503, "Falta el clasificador ONNX o Keras")
    return carpeta


def cargar_onnx(archivo):
    import numpy as np
    import onnxruntime as ort

    motor = ort.InferenceSession(str(archivo), providers=["CPUExecutionProvider"])
    entradas = motor.get_inputs()
    if len(entradas) != 1 or entradas[0].type != "tensor(float)" or len(entradas[0].shape) != 2 or entradas[0].shape[-1] != 126:
        raise ValueError("Se requiere una entrada float32 de 126 valores")
    nombre = entradas[0].name

    def inferir(vector):
        return motor.run(None, {nombre: np.asarray([vector], dtype=np.float32)})[0]

    return inferir


def cargar_keras(carpeta, cantidad_clases):
    from motores_keras import cargar_modelo, inferir_una_mano

    configuracion = json.loads((carpeta / "entrada.json").read_text(encoding="utf-8"))
    if configuracion != {"formato": FORMATO_MANO}:
        raise ValueError("Confirme que la CNN usa la normalización de mano de Copiloto")
    modelo = cargar_modelo(carpeta / "modelo.keras")
    if modelo.output_shape != (None, cantidad_clases):
        raise ValueError("La cantidad de etiquetas debe coincidir con la salida de la CNN")

    def inferir(vector):
        return inferir_una_mano(modelo, vector)

    return inferir


@lru_cache(maxsize=2)
def clasificador(carpeta):
    etiquetas = json.loads((carpeta / "etiquetas.json").read_text(encoding="utf-8"))
    if not isinstance(etiquetas, list) or not etiquetas or not all(isinstance(e, str) and e.strip() for e in etiquetas):
        raise ValueError("Etiquetas inválidas")
    archivo_onnx = carpeta / "modelo.onnx"
    if archivo_onnx.is_file():
        inferir = cargar_onnx(archivo_onnx)
    else:
        if len(set(etiquetas)) != len(etiquetas):
            raise ValueError("Las etiquetas de Keras deben ser únicas")
        inferir = cargar_keras(carpeta, len(etiquetas))
    return inferir, etiquetas


@rutas_motores.post("/predict", response_model=ResultadoPrediccion)
def predecir(datos: Prediccion):
    with conexion() as db:
        s = sesion(db, datos.session_id)
        if s["fin"]:
            raise HTTPException(409, "Sesión cerrada")
        modelo = db.execute("SELECT nombre,umbral_confianza FROM version_modelo WHERE id_version=%s", (s["id_version"],)).fetchone()
    if not modelo:
        raise HTTPException(503, "La sesión no tiene un clasificador configurado")
    carpeta = directorio_modelo(modelo["nombre"])
    try:
        import numpy as np
        inferir, etiquetas = clasificador(carpeta)
        salida = np.asarray(inferir(datos.vector))
        if salida.shape != (1, len(etiquetas)) or not np.isfinite(salida).all() or np.any(salida < 0) or np.any(salida > 1):
            raise ValueError("Se esperaban probabilidades por clase")
        indice = int(np.argmax(salida[0]))
        confianza = float(salida[0, indice])
        return {"seña": etiquetas[indice], "confianza": confianza, "aceptada": confianza >= float(modelo["umbral_confianza"])}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(503, "Clasificador ausente o incompatible") from exc


@lru_cache(maxsize=1)
def transcriptor(carpeta):
    from faster_whisper import WhisperModel
    return WhisperModel(carpeta, device="cpu", compute_type="int8", local_files_only=True)


@rutas_motores.post("/stt", response_model=Transcripcion)
def transcribir(audio: UploadFile = File(...)):
    if not audio.content_type or audio.content_type.split(";")[0] not in {"audio/webm", "audio/ogg", "audio/mp4", "audio/wav"}:
        raise HTTPException(415, "Formato de audio no admitido")
    if not audio.size:
        raise HTTPException(422, "Audio vacío")
    if audio.size > 10 * 1024 * 1024:
        raise HTTPException(413, "Audio mayor de 10 MiB")
    carpeta = os.getenv("COPILOTO_STT")
    if not carpeta or not Path(carpeta).is_dir():
        raise HTTPException(503, "Transcripción local sin configurar")
    try:
        motor = transcriptor(carpeta)
    except Exception as exc:
        raise HTTPException(503, "No se pudo cargar el transcriptor") from exc
    try:
        segmentos, _ = motor.transcribe(audio.file, language="es", beam_size=1)
        return {"texto": " ".join(s.text.strip() for s in segmentos).strip()}
    except (ValueError, RuntimeError, OSError) as exc:
        raise HTTPException(422, "No se pudo interpretar el audio") from exc
