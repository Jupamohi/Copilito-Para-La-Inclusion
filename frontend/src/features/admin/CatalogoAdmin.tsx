import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router';
import { useEstado } from '../../app/estado';
import { IconoConversacion as Icono } from '../conversacion/IconoConversacion';
import '../../styles/catalogo.css';
import { Avatar3D } from '../../components/avatar/Avatar3D';
import { MarcoPantalla } from '../../components/MarcoPantalla';
import { textos } from '../../i18n/textos';
import { rutaPublica } from '../../lib/rutaPublica';
import { AvisoRecurso, useRecursoAdmin } from './recursos';

const contenido = textos.catalogoAdmin;

export function CatalogoAdmin() {
  const token = useOutletContext<string>();
  const { api } = useEstado();
  const { recurso, reintentar } = useRecursoAdmin(token, api.listarReconocibles);
  const [seleccion, setSeleccion] = useState<string>();
  const [buscar, filtrar] = useState('');
  const [lista, cambiarVista] = useState(false);
  const [orden, ordenar] = useState('az');
  const entradas = recurso.fase === 'lista' ? recurso.datos.filter(e =>
    e.glosa.toLocaleLowerCase().includes(buscar.trim().toLocaleLowerCase())
  ).sort((a,b) => a.glosa.localeCompare(b.glosa, 'es') * (orden === 'az' ? 1 : -1)) : [];
  const vista = useRef<HTMLDialogElement>(null);
  const sena =
    recurso.fase === 'lista'
      ? recurso.datos.find(({ id }) => id === seleccion)
      : undefined;

  useEffect(() => {
    if (sena && !vista.current?.open) vista.current?.showModal();
  }, [sena]);

  return (
    <MarcoPantalla titulo={textos.catalogo} clase="catalogo-panel">
      <img className="catalogo-mascota" src={rutaPublica('marca/gato-resumen.png')} alt="" />
      <p>Consulta el vocabulario que puede identificar el modelo vigente.</p>
      {recurso.fase !== 'lista' ? (
        <AvisoRecurso estado={recurso} reintentar={reintentar} />
      ) : recurso.datos.length ? (
        <div className="catalogo-contenido">
          <div className="catalogo-cifras">
            <div><strong>{recurso.datos.length}</strong>Señas del modelo</div>
            <div><strong>{recurso.datos.filter(e => e.animacion).length}</strong>Con animación registrada</div>
          </div>
          <div className="catalogo-herramientas">
            <input className="campo" type="search" aria-label="Buscar una seña" placeholder="Buscar una seña…" value={buscar} onChange={e => filtrar(e.target.value)} />
            <select className="campo" aria-label="Ordenar por nombre" value={orden} onChange={e => ordenar(e.target.value)}>
              <option value="az">Nombre (A–Z)</option><option value="za">Nombre (Z–A)</option>
            </select>
            <button className="boton boton-secundario" aria-pressed={lista} onClick={() => cambiarVista(!lista)}>Vista de lista</button>
          </div>
          {!entradas.length && <p role="status">Sin coincidencias.</p>}
          <ul className={lista ? 'catalogo-fichas lista' : 'catalogo-fichas'}>
            {entradas.map((entrada) => (
              <li key={entrada.id}>
                <button className="catalogo-miniatura" onClick={() => setSeleccion(entrada.id)} aria-label={contenido.verSena(entrada.glosa)}>
                  <strong aria-hidden="true">{entrada.glosa.length === 1 ? entrada.glosa : <Icono nombre="mano" />}</strong>
                  <span><Icono nombre="reproducir" /></span>
                </button>
                <div><small>{entrada.glosa.length === 1 ? 'Alfabeto LSC' : 'Vocabulario LSC'}</small>
                  <h2>{entrada.glosa.length === 1 ? 'Letra ' + entrada.glosa : entrada.glosa}</h2>
                  <p>{entrada.descripcion || (entrada.animacion ? 'Animación registrada' : 'Animación pendiente')}</p>
                  <div className="catalogo-opciones">
                    <button type="button" onClick={() => setSeleccion(entrada.id)}><Icono nombre="reproducir" /> Ver animación</button>
                    <button aria-label={'Revisar ficha de ' + entrada.glosa} onClick={() => setSeleccion(entrada.id)}><Icono nombre="editar" /></button>
                    <button aria-label={'Más opciones de ' + entrada.glosa} onClick={() => setSeleccion(entrada.id)}><Icono nombre="opciones" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {sena && (
            <dialog ref={vista} className="catalogo-detalle" aria-labelledby="titulo-ficha" onClose={() => setSeleccion(undefined)}>
              <div className="catalogo-detalle-cuerpo"><div className="catalogo-previa"><Icono nombre="persona" /><span>Animación</span></div>
              <div><small>{sena.glosa.length === 1 ? 'Alfabeto LSC' : 'Vocabulario LSC'}</small>
                <h2 id="titulo-ficha">{sena.glosa}</h2>
                <p>{sena.descripcion || 'Seña del modelo vigente.'}</p>
                <hr /><p>Muestras de entrenamiento: sin recuento disponible</p>
                <p>Animación: {sena.animacion ? 'Registrada' : 'Pendiente'}</p>
              </div></div>
              {sena.animacion && <Avatar3D
                key={sena.id}
                frase={sena.glosa}
                titulo={contenido.vista(sena.glosa)}
                secuencia={[
                  {
                    palabra: sena.glosa,
                    glosa: sena.glosa,
                    fuera_de_vocabulario: false,
                    animacion: sena.animacion,
                  },
                ]}
              />}
              <button className="boton" onClick={() => vista.current?.close()}>Cerrar ficha</button>
            </dialog>
          )}
        </div>
      ) : (
        <p>{contenido.vacio}</p>
      )}
    </MarcoPantalla>
  );
}
