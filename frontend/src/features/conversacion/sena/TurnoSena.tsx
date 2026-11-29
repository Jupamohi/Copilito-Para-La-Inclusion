import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { textos } from '../../../i18n/textos';
import { adaptarManos } from '../../../lib/mediapipe/adaptarManos';
import { dibujarManos } from '../../../lib/mediapipe/dibujarManos';
import type { CapturaManos } from '../../../lib/mediapipe/protocolo';
import type { DetectedHand } from '../../../lib/vector';
import { AvisoCamara } from '../../dispositivos/AvisoCamara';
import { camaraVisible, useCamara } from '../../dispositivos/useCamara';
import { IconoConversacion as Icono } from '../IconoConversacion';
import { useEstado } from '../../../app/estado';
import { landmarksToVector } from '../../../lib/vector';
import { hablarEnEspanol } from '../../../lib/tts';

const contenido = textos.sena;
const porcentaje = new Intl.NumberFormat('es-CO', {
  style: 'percent',
  maximumFractionDigits: 1,
});
// TODO(supuesto): ajustar la antigüedad máxima del fotograma en los dispositivos del piloto.
const vigenciaCapturaMs = 750;

export function TurnoSena({
  sessionId,
  camaraId,
}: {
  sessionId: string;
  camaraId: string | null;
}) {
  const { api, dispatch, estado: { participante } } = useEstado();
  const permiso = useRef(false);
  const [acepta, aceptar] = useState(false);
  const [muestra, seleccionar] = useState<{id:string; predicha:string; vector:number[]} | null>(null);
  const [correccion, corregir] = useState('');
  const [enviando, enviar] = useState(false);
  const [mensajeRevision, informar] = useState('');
  async function guardar(confirmada: string) {
    if (!permiso.current || !muestra || !participante || enviando) return;
    enviar(true);
    try {
      await api.revisarLetra({ ...muestra, confirmada, permiso: 'entrenamiento-v1',
        session_id: sessionId, id_participante: participante });
      seleccionar(null);
      corregir('');
      informar('Muestra guardada para revisión.');
    } catch {
      informar('No se pudo guardar la muestra. Comprueba la conexión y el consentimiento antes de reintentar.');
    } finally { enviar(false); }
  }
  const [texto, escribir] = useState('');
  const [lectura, mostrar] = useState('Esperando una mano');
  const [tamano, ajustar] = useState(36);
  const [aviso, avisar] = useState('');
  const voz = useRef<(() => void) | undefined>();
  useEffect(() => () => voz.current?.(), []);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const ultima = useRef<{ manos: DetectedHand[]; tiempo: number } | null>(null);

  const dibujar = useCallback(
    (captura: CapturaManos, video: HTMLVideoElement) => {
      ultima.current = {
        manos: captura.luzSuficiente ? adaptarManos(captura) : [],
        tiempo: performance.now(),
      };
      if (lienzo.current)
        dibujarManos(lienzo.current, video, captura.landmarks);
    },
    [],
  );
  const {
    video,
    estado: camara,
    seleccion,
    abrir,
  } = useCamara(camaraId, dibujar);
  const visible = camaraVisible(camara);
  const falloCamara = !visible && camara.fase !== 'solicitando';
  useEffect(() => {
    if (!visible) return;
    const control = new AbortController();
    let anterior = '';
    let escrita = '';
    let ocupado = false;
    let ausencias = 0;
    let siguiente = 0;
    async function leer() {
      const captura = ultima.current;
      if (!captura?.manos.length || performance.now() - captura.tiempo > vigenciaCapturaMs) {
        anterior = '';
        if (++ausencias >= 2) {
          escrita = '';
          mostrar('Esperando una mano');
        }
        return;
      }
      ausencias = 0;
      if (ocupado || performance.now() < siguiente) return;
      ocupado = true;
      const inicio = performance.now();
      try {
        const vector = landmarksToVector(captura.manos);
        const respuesta = await api.predecir({ session_id: sessionId, vector }, control.signal);
        if (control.signal.aborted || !ultima.current?.manos.length || performance.now() - ultima.current.tiempo > vigenciaCapturaMs) return;
        const letra = respuesta.seña?.trim() || '';
        if (!respuesta.aceptada || !letra) {
          anterior = '';
          mostrar('Mantén la mano quieta un instante');
          return;
        }
        mostrar(letra + ' · ' + porcentaje.format(respuesta.confianza));
        if (anterior === letra && escrita !== letra) {
          escrita = letra;
          const predicha = letra.toUpperCase();
          if (permiso.current && /^[A-ZÑ]$/.test(predicha)) {
            const capturaParaRevision = { id: crypto.randomUUID(), predicha, vector: Array.from(vector) };
            seleccionar(pendiente => pendiente ?? capturaParaRevision);
          }
          const valor = respuesta.texto?.trim() || letra;
          escribir(previo => previo + valor);
          dispatch({ type: 'confirmarIntervencion', sesionId: sessionId, datos: {
            interlocutor: 'sordo', tipo: 'seña', texto: valor, confianza: respuesta.confianza,
            confirmada: true, latencia_ms: Math.round(performance.now() - inicio),
          } });
        }
        anterior = letra;
      } catch {
        if (!control.signal.aborted) {
          anterior = '';
          mostrar('No se pudo consultar el reconocedor. Reintentando…');
          siguiente = performance.now() + 3000;
        }
      } finally {
        ocupado = false;
      }
    }
    const reloj = window.setInterval(() => void leer(), 500);
    return () => { control.abort(); window.clearInterval(reloj); };
  }, [api, dispatch, sessionId, visible]);

  return (
    <>
      <p className="sala-privacidad">
        <Icono nombre="candado" /> {textos.privacidadManos}
      </p>
      <div className="sala-paneles">
        <section
          className="sala-tarjeta sala-captura"
          aria-labelledby="titulo-captura"
        >
          <h2 id="titulo-captura">
            <Icono nombre="camara" /> Cámara en vivo
          </h2>
          <div className="sala-video">
            <div className="sala-video-directo" hidden={!visible}>
              <video
                ref={video}
                autoPlay
                playsInline
                muted
                className="vista-camara block"
                aria-label={textos.dispositivos.vistaPrevia}
              />
              <canvas
                ref={lienzo}
                aria-hidden="true"
                className="superposicion-manos"
              />
            </div>
            {!visible && <Icono nombre="camara" />}
            <div className="sala-aviso-camara">
              <AvisoCamara camara={camara} />
            </div>
          </div>
          <p className="sala-instrucciones">Haz una letra y mantén la mano quieta. Para repetirla, retira la mano un instante.</p>
          <div className="sala-controles">
            {falloCamara && (
              <button
                type="button"
                className="boton boton-secundario"
                onClick={() => {
                  ultima.current = null;
                  abrir(camara.fase === 'sinCamara' ? null : seleccion || null);
                }}
              >
                <Icono nombre="reintentar" /> {textos.dispositivos.reintentar}
              </button>
            )}
            {visible && (
              <span className="sala-insignia">
                <Icono nombre="camara" /> Cámara activa
              </span>
            )}
            {camara.fase === 'evaluada' && camara.luzSuficiente && (
              <span className="sala-insignia">
                <Icono nombre="luz" /> Buena iluminación
              </span>
            )}
          </div>
          <Link to="/preparacion">{contenido.volverPreparacion}</Link>
        </section>
        <section
          className="sala-tarjeta sala-resultado"
          aria-labelledby="titulo-resultado"
        >
          <h2 id="titulo-resultado">
            <Icono nombre="brillo" /> Lo que entendí
          </h2>
          <div className="sala-controles" aria-label="Tamaño del texto">
            <button className="boton boton-secundario" aria-label="Reducir texto" disabled={tamano <= 24} onClick={() => ajustar(tamano - 6)}>A−</button>
            <button className="boton boton-secundario" aria-label="Ampliar texto" disabled={tamano >= 60} onClick={() => ajustar(tamano + 6)}>A+</button>
          </div>
          <textarea aria-label="Texto reconocido" rows={3} placeholder="Aquí aparecerán tus letras" style={{fontSize: tamano, width:'100%', padding:'0.5em', borderRadius:12}} value={texto} onChange={e => escribir(e.target.value)} />
          <p role="status"><strong>Lectura actual</strong> · {visible ? lectura : 'Cámara inactiva'}</p>
          <div className="sala-controles">
            <button className="boton boton-secundario" onClick={() => escribir(t => t + ' ')}>Espacio</button>
            <button className="boton boton-secundario" disabled={!texto} onClick={() => escribir(t => t.slice(0,-1))}>Borrar</button>
            <button className="boton boton-secundario" disabled={!texto} onClick={() => escribir('')}>Limpiar todo</button>
            <button className="boton boton-secundario" disabled={!texto} onClick={async () => {
              try { await navigator.clipboard.writeText(texto); avisar('Texto copiado'); }
              catch { avisar('Selecciona el texto para copiarlo manualmente'); }
            }}>Copiar</button>
            <button className="boton" disabled={!texto} onClick={() => {
              voz.current?.();
              voz.current = hablarEnEspanol(texto, estado => avisar(contenido.voz[estado]));
            }}>Escuchar</button>
          </div>
          <p role="status">{aviso}</p>
          {participante && <section aria-label="Revisión voluntaria de letras">
            <h3>Ayudar a mejorar el reconocimiento</h3>
            <label><input type="checkbox" checked={acepta} disabled={enviando} onChange={e => {
              permiso.current = e.target.checked;
              aceptar(e.target.checked);
              seleccionar(null);
              corregir('');
              informar('');
            }} /> Autorizo guardar los puntos de mi mano, la letra detectada, mi respuesta y la versión del modelo para entrenar futuras versiones.</label>
            {acepta && <p>Puedes omitir cada muestra. Al retirar tu consentimiento se eliminan las muestras guardadas.</p>}
            {acepta && !muestra && <p>Haz una letra para revisarla.</p>}
            {acepta && muestra && <fieldset disabled={enviando}>
              <legend>¿Hiciste la letra {muestra.predicha}?</legend>
              <button className="boton" onClick={() => guardar(muestra.predicha)}>Es correcta</button>
              <label> Letra que hiciste <select value={correccion} onChange={e => corregir(e.target.value)}>
                <option value="">Selecciona la letra</option>
                {Array.from('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ').filter(l => l !== muestra.predicha).map(l => <option key={l}>{l}</option>)}
              </select></label>
              <button className="boton boton-secundario" disabled={!correccion} onClick={() => guardar(correccion)}>Guardar corrección</button>
              <button className="boton boton-secundario" onClick={() => { seleccionar(null); corregir(''); informar('Muestra omitida.'); }}>Omitir</button>
            </fieldset>}
            <p role="status">{enviando ? 'Guardando muestra…' : mensajeRevision}</p>
          </section>}
        </section>
      </div>
    </>
  );
}
