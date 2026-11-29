import os

from fastapi import HTTPException


def cargar_modelo(archivo):
    os.environ.setdefault("KERAS_BACKEND", "jax")
    from keras.saving import load_model

    modelo = load_model(archivo, compile=False, safe_mode=True)
    if modelo.input_shape != (None, 21, 3):
        raise ValueError("Se esperaba una mano con 21 puntos XYZ por muestra")
    return modelo


def inferir_una_mano(modelo, vector):
    import numpy as np

    bloques = np.asarray(vector, dtype=np.float32).reshape(2, 21, 3)
    presentes = np.any(bloques != 0, axis=(1, 2))
    if presentes.sum() != 1:
        raise HTTPException(422, "Para reconocer una letra, muestra una sola mano")
    return modelo(bloques[presentes], training=False)

