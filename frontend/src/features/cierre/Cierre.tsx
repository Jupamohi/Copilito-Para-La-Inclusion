import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useEstado } from '../../app/estado';
import { MarcoPantalla } from '../../components/MarcoPantalla';
import { textos } from '../../i18n/textos';
import { useSolicitud } from '../../lib/useSolicitud';
import { IconoConversacion as Icono } from '../conversacion/IconoConversacion';
import '../../styles/cierre.css';

const contenido = textos.resumen;
const fecha = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'long',
  timeZone: 'America/Bogota',
});
const hora = new Intl.DateTimeFormat('es-CO', {
  timeStyle: 'short',
  timeZone: 'America/Bogota',
});
const unidades = (unit: 'hour' | 'minute' | 'second') =>
  new Intl.NumberFormat('es-CO', { style: 'unit', unit, unitDisplay: 'long' });
const reloj = {
  horas: unidades('hour'),
  minutos: unidades('minute'),
  segundos: unidades('second'),
};

function formatearDuracion(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return contenido.datoNoDisponible;
  const segundos = Math.floor(ms / 1000);
  if (!segundos && ms > 0) return contenido.menosDeUnSegundo;
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor(segundos / 60) % 60;
  return [
    horas ? reloj.horas.format(horas) : '',
    minutos ? reloj.minutos.format(minutos) : '',
    reloj.segundos.format(segundos % 60),
  ]
    .filter(Boolean)
    .join(', ');
}

function duracionDigital(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return contenido.datoNoDisponible;
  const segundos = Math.floor(ms / 1000);
  return [Math.floor(segundos / 3600), Math.floor(segundos / 60) % 60, segundos % 60]
    .map(unidad => String(unidad).padStart(2, '0'))
    .join(':');
}

function descargarTexto(texto: string) {
  const url = URL.createObjectURL(
    new Blob([texto], { type: 'text/plain;charset=utf-8' }),
  );
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'copilito-conversacion.txt';
  document.body.append(enlace);
  try {
    enlace.click();
  } finally {
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function Cierre({ piloto }: { piloto: boolean }) {
  const { api, estado, dispatch, finalizarSesion } = useEstado();
  const navigate = useNavigate();
  const descarga = useSolicitud();
  const [descargada, setDescargada] = useState(false);
  const resultado = useRef<HTMLHeadingElement>(null);
  const [instanteResumen] = useState(Date.now);
  const cierre = estado.cierre;
  const id = estado.sesion?.session_id;

  useEffect(() => {
    if (cierre.fase === 'finalizada') resultado.current?.focus();
  }, [cierre.fase]);

  if (!estado.sesion || !id) {
    return (
      <MarcoPantalla titulo={textos.cierre}>
        <p>{contenido.sinSesion}</p>
        <Link to="/">{textos.inicio}</Link>
      </MarcoPantalla>
    );
  }

  const inicio = new Date(estado.sesion.inicio);
  const fechaValida = Number.isFinite(inicio.getTime());
  const historial = [
    ...estado.intervencionesRegistradas,
    ...estado.intervencionesPendientes,
  ];
  const finalizando = cierre.fase === 'finalizando';
  const duracion = cierre.fase === 'finalizada'
    ? cierre.duracionMs
    : fechaValida ? Math.max(0, instanteResumen - inicio.getTime()) : NaN;

  function descargarVistaPrevia() {
    const momento = fechaValida ? `${fecha.format(inicio)} · ${hora.format(inicio)}` : contenido.datoNoDisponible;
    const mensajes = historial.map(({ interlocutor, texto }) =>
      `${contenido.interlocutores[interlocutor]}: ${texto}`,
    );
    descargarTexto([
      textos.cierre,
      momento,
      `${contenido.duracion}: ${duracionDigital(duracion)}`,
      '',
      ...mensajes,
    ].join('\n'));
    setDescargada(true);
  }

  function exportar(sesionId: string) {
    setDescargada(false);
    void descarga.ejecutar(
      () => api.exportarSesion(sesionId),
      (texto) => {
        descargarTexto(texto);
        setDescargada(true);
      },
    );
  }

  function nuevaSesion() {
    dispatch({ type: 'nuevaSesion' });
    void navigate('/consentimiento', { replace: true });
  }

  return (
    <MarcoPantalla titulo={textos.cierre} clase="resumen-panel">
      <p className="resumen-subtitulo">
        {cierre.fase === 'finalizada' ? 'Consulta los datos y el historial de tu sesión.' : 'Revisa tu sesión antes de finalizar.'}
      </p>
      <img
        className="resumen-gato"
        src="/marca/gato-resumen.png"
        alt=""
        width={1616}
        height={973}
      />
      <section className="resumen-estado" aria-labelledby="resumen-sesion">
        <span className="resumen-confirmacion"><Icono nombre="check" /></span>
        <div>
          <h2 ref={resultado} id="resumen-sesion" tabIndex={-1}>
            {cierre.fase === 'finalizada' ? contenido.finalizada : 'Conversación lista para finalizar'}
          </h2>
          <p>{cierre.fase === 'finalizada' ? 'Ya puedes descargar el historial.' : 'Revisa el resumen y finaliza cuando estés listo.'}</p>
        </div>
      </section>
      <dl className="resumen-datos">
        <div>
          <span className="resumen-icono"><Icono nombre="calendario" /></span>
          <div>
            <dt>{contenido.fecha}</dt>
            <dd>{fechaValida ? <time dateTime={estado.sesion.inicio}>{fecha.format(inicio)}</time> : contenido.datoNoDisponible}</dd>
          </div>
        </div>
        <div>
          <span className="resumen-icono"><Icono nombre="reloj" /></span>
          <div>
            <dt>{contenido.hora}</dt>
            <dd>{fechaValida ? <time dateTime={estado.sesion.inicio}>{hora.format(inicio)}</time> : contenido.datoNoDisponible}</dd>
          </div>
        </div>
        <div>
          <span className="resumen-icono"><Icono nombre="duracion" /></span>
          <div>
            <dt>{cierre.fase === 'finalizada' ? contenido.duracion : 'Duración estimada'}</dt>
            <dd><span aria-hidden="true">{duracionDigital(duracion)}</span><span className="sr-only">{formatearDuracion(duracion)}</span></dd>
          </div>
        </div>
      </dl>
      <section aria-labelledby="historial-sesion" className="resumen-historial">
        <h2 id="historial-sesion"><Icono nombre="chat" /> {contenido.historial}</h2>
        <div className="resumen-registro" role="region" aria-labelledby="historial-sesion" tabIndex={historial.length ? 0 : undefined}>
          {historial.length ? (
            <ol role="list">
              {historial.map((intervencion, indice) => (
                <li key={indice} className={intervencion.interlocutor === 'sordo' ? 'resumen-senas' : undefined}>
                  <span className="resumen-icono"><Icono nombre={intervencion.interlocutor === 'sordo' ? 'mano' : 'micro'} /></span>
                  <div className="resumen-mensaje">
                    <p className="resumen-interlocutor">{contenido.interlocutores[intervencion.interlocutor]}</p>
                    <p>{intervencion.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : <p>{contenido.historialVacio}</p>}
        </div>
      </section>
      <p className="resumen-privacidad">
        <Icono nombre="escudo" />
        <span><strong>Privacidad.</strong> Revisa el historial de esta sesión. Si lo descargas, se guarda una copia en tu dispositivo.</span>
      </p>
      {cierre.fase === 'error' && (
        <p role="alert" className="aviso aviso-error">
          {cierre.mensaje}
        </p>
      )}
      {descarga.error && (
        <p role="alert" className="aviso aviso-error">
          {descarga.error}
        </p>
      )}
      <p
        role="status"
        className={
          finalizando || descarga.cargando || descargada ? 'aviso' : 'sr-only'
        }
      >
        {finalizando
          ? contenido.finalizando
          : descarga.cargando
            ? contenido.exportando
            : descargada
              ? contenido.descargaLista
              : ''}
      </p>
      <div className="resumen-acciones">
        {cierre.fase === 'finalizada' ? (
          <>
            <button
              type="button"
              className="boton"
              disabled={descarga.cargando}
              onClick={() => exportar(id)}
            >
              <Icono nombre="descarga" />
              {descarga.error
                ? contenido.reintentarExportacion
                : contenido.exportar}
            </button>
            {piloto && (
              <Link className="boton boton-secundario" to="/sus">
                {contenido.responder}
              </Link>
            )}
            <button
              type="button"
              className="boton boton-secundario"
              onClick={nuevaSesion}
            >
              {contenido.nuevaSesion}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="boton"
              disabled={finalizando}
              onClick={() =>
                void finalizarSesion(id, estado.intervencionesPendientes)
              }
            >
              <Icono nombre="check" />
              {cierre.fase === 'error'
                ? contenido.reintentarCierre
                : contenido.finalizar}
            </button>
            {!finalizando && (
              <Link className="boton boton-secundario" to="/conversacion">
                <Icono nombre="atras" /> {contenido.volverConversacion}
              </Link>
            )}
            <button type="button" className="boton boton-secundario resumen-descarga" disabled={finalizando} onClick={descargarVistaPrevia}>
              <Icono nombre="descarga" /> Descargar resumen
            </button>
          </>
        )}
      </div>
    </MarcoPantalla>
  );
}

