import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { Sena } from '../api/tipos';
import { useEstado } from '../app/estado';
import { IconoConversacion as Icono } from '../features/conversacion/IconoConversacion';
import { resolverFuente } from '../lib/avatar/fuentes';
import { rutaPublica } from '../lib/rutaPublica';
import { Avatar3D } from './avatar/Avatar3D';
import '../styles/catalogo-publico.css';

const letrasAnimadas = new Set('ABCDEFIKLMNOPQRTUVWXY');

function animacionExperimental(sena: Sena) {
  const letra = sena.glosa.trim().toUpperCase();
  return letrasAnimadas.has(letra) ? `copiloto-alfabeto-lsc.glb#LSC-${letra}` : null;
}

const categoria = (sena: Sena) => sena.glosa.trim().length === 1 ? 'Alfabeto LSC' : 'Vocabulario LSC';
const nombre = (sena: Sena) => categoria(sena) === 'Alfabeto LSC' ? `Letra ${sena.glosa}` : sena.glosa;
const animacionRegistrada = (sena: Sena) => resolverFuente(sena.animacion).formato !== 'generico';
const animada = (sena: Sena) => animacionRegistrada(sena) || Boolean(animacionExperimental(sena));
const normalizar = (texto: string) => texto.trim().toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '');

export function CatalogoPublico() {
  const { api } = useEstado();
  const [consulta, buscar] = useState('');
  const [orden, ordenar] = useState('az');
  const [intento, reintentar] = useState(0);
  const [senas, cargar] = useState<Sena[] | null>(null);
  const [error, informar] = useState(false);
  const [seleccion, seleccionar] = useState<Sena | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => { titulo.current?.focus(); }, []);

  useEffect(() => {
    const control = new AbortController();
    void api.listarCatalogo(control.signal).then(datos => {
      if (!control.signal.aborted) cargar(datos);
    }).catch(() => {
      if (!control.signal.aborted) informar(true);
    });
    return () => control.abort();
  }, [api, intento]);

  useEffect(() => {
    if (seleccion && !dialogo.current?.open) dialogo.current?.showModal();
  }, [seleccion]);

  const visibles = senas?.filter(sena =>
    normalizar(`${nombre(sena)} ${sena.descripcion}`).includes(normalizar(consulta)),
  ).sort((a, b) => a.glosa.localeCompare(b.glosa, 'es') * (orden === 'az' ? 1 : -1));

  return (
    <div className="publico-lsc">
      <section className="publico-lsc-hero" aria-labelledby="titulo-catalogo">
        <div>
          <p className="publico-lsc-etiqueta"><Icono nombre="libro" /> Catálogo de señas</p>
          <h1 id="titulo-catalogo" ref={titulo} tabIndex={-1}>Explora y aprende LSC</h1>
          <p>Conoce las señas que Copiloto puede identificar en Lengua de Señas Colombiana.</p>
          {senas && <span className="publico-lsc-insignia"><Icono nombre="check" /> {senas.length} {senas.length === 1 ? 'seña disponible' : 'señas disponibles'}</span>}
        </div>
        <img alt="" src={rutaPublica('marca/gato-catalogo-publico.png')} />
      </section>
      <div className="publico-lsc-contenido">
        <section aria-label="Señas disponibles">
          {error ? (
            <div className="aviso aviso-error" role="alert">
              <p>No pudimos cargar las señas del modelo vigente.</p>
              <button className="boton boton-secundario" onClick={() => { informar(false); reintentar(intento + 1); }}>Reintentar</button>
            </div>
          ) : !senas ? <p role="status">Cargando catálogo…</p> : (
            <>
              <label className="publico-lsc-buscador">
                <span className="sr-only">Buscar una seña</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></svg>
                <input type="search" placeholder="Buscar una seña…" value={consulta} onChange={e => buscar(e.target.value)} />
              </label>
              <div className="publico-lsc-orden">
                <h2>Señas disponibles</h2>
                <label>Ordenar por <select value={orden} onChange={e => ordenar(e.target.value)}><option value="az">Nombre (A–Z)</option><option value="za">Nombre (Z–A)</option></select></label>
              </div>
              {!visibles?.length && <p role="status">{senas.length ? 'No hay señas que coincidan con la búsqueda.' : 'El prototipo aún no tiene señas disponibles.'}</p>}
              <ul className="publico-lsc-tarjetas" role="list">
                {visibles?.map(sena => (
                  <li key={sena.id}>
                    <button type="button" aria-haspopup="dialog" onClick={() => seleccionar(sena)}>
                      <span className="publico-lsc-miniatura" aria-hidden="true">
                        {categoria(sena) === 'Alfabeto LSC' ? sena.glosa : <Icono nombre="mano" />}
                        <span><Icono nombre={animada(sena) ? 'reproducir' : 'libro'} /></span>
                      </span>
                      <span className="publico-lsc-cuerpo">
                        <span className="publico-lsc-insignia">{categoria(sena)}</span>
                        <strong>{nombre(sena)}</strong>
                        <span>{animada(sena) ? 'Ver seña' : 'Ver ficha'}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <aside className="publico-lsc-guia" aria-labelledby="guia-lsc">
          <h2 id="guia-lsc">Aprende con Copiloto</h2>
          <ol>
            <li><Icono nombre="reproducir" /><div><strong>Observa</strong><p>Abre una ficha y consulta la demostración si está disponible.</p></div></li>
            <li><Icono nombre="mano" /><div><strong>Imita</strong><p>Haz la seña frente a la cámara.</p></div></li>
            <li><Icono nombre="check" /><div><strong>Comprueba</strong><p>Verifica si el modelo identifica la seña.</p></div></li>
          </ol>
        </aside>
      </div>
      <section className="publico-lsc-practicar">
        <img alt="" src={rutaPublica('marca/gato-practicar-catalogo.png')} />
        <div><h2>¿Quieres poner en práctica lo aprendido?</h2><p>Usa la cámara y prueba las señas disponibles.</p></div>
        <Link className="boton boton-secundario" to="/consentimiento"><Icono nombre="camara" /> Probar Copiloto <Icono nombre="atras" /></Link>
      </section>
      {seleccion && (
        <dialog className="publico-lsc-dialogo" ref={dialogo} aria-labelledby="titulo-sena" onClose={() => seleccionar(null)}>
          <header>
            <div><p>Catálogo / {categoria(seleccion)}</p><h2 id="titulo-sena">{nombre(seleccion)}</h2></div>
            <button type="button" aria-label="Cerrar ficha" onClick={() => dialogo.current?.close()}>×</button>
          </header>
          <div className="publico-lsc-detalle">
            {animacionRegistrada(seleccion) ? (
              <Avatar3D frase={seleccion.glosa} titulo={`Demostración de ${nombre(seleccion)}`} secuencia={[{
                palabra: seleccion.glosa, glosa: seleccion.glosa, fuera_de_vocabulario: false, animacion: seleccion.animacion,
              }]} />
            ) : animacionExperimental(seleccion) ? (
              <div className="publico-lsc-prueba">
                <Avatar3D
                  frase={seleccion.glosa}
                  titulo={`Demostración experimental de ${nombre(seleccion)}`}
                  encuadre="torso"
                  secuencia={[{
                    palabra: seleccion.glosa,
                    glosa: seleccion.glosa,
                    fuera_de_vocabulario: false,
                    animacion: animacionExperimental(seleccion),
                  }]}
                />
                <p>Pose del avatar basada en el dataset LSC70. Pendiente de validación lingüística.</p>
              </div>
            ) : (
              <div className="publico-lsc-prueba"><p>Demostración pendiente.</p></div>
            )}
            <div className="publico-lsc-significado">
              <h3>Significado</h3>
              <p>{seleccion.descripcion || (categoria(seleccion) === 'Alfabeto LSC' ? `Letra ${seleccion.glosa} del alfabeto de LSC.` : 'Descripción pendiente.')}</p>
              <dl><dt>Idioma</dt><dd>Lengua de Señas Colombiana</dd></dl>
              <p className="publico-lsc-disponible"><Icono nombre="check" /> Disponible en el prototipo</p>
              <Link className="boton" to="/consentimiento"><Icono nombre="camara" /> Practicar esta seña</Link>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
