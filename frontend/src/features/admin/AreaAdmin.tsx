import { NavLink, Navigate, Outlet, useLocation } from 'react-router';
import { useEstado } from '../../app/estado';
import { rutaPublica } from '../../lib/rutaPublica';
import { textos } from '../../i18n/textos';

import { IconoConversacion as Icono } from '../conversacion/IconoConversacion';
export const seccionesAdmin = [
  { ruta: '/admin/catalogo', icono: 'libro', titulo: textos.catalogo },
  { ruta: '/admin/muestras', icono: 'subir', titulo: textos.muestras },
  { ruta: '/admin/modelo', icono: 'ajustes', titulo: textos.modelo },
] as const;

export function AreaAdmin() {
  const { estado, dispatch } = useEstado();
  const { pathname } = useLocation();
  // TODO(supuesto): el contrato confirma la vigencia al acceder al recurso protegido.
  if (!estado.token)
    return <Navigate to="/admin/login" state={{ desde: pathname }} replace />;

  return (
    <div className={'catalogo-admin'}>
      <nav
        aria-label={textos.administracion.navegacion}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-borde bg-superficie p-3"
      >
        <strong className="catalogo-lateral">Panel de administración</strong>
        {seccionesAdmin.map(({ ruta, titulo, icono }) => (
          <NavLink
            key={ruta}
            to={ruta}
            className={({ isActive }) =>
              `rounded-md px-2 py-2 ${isActive ? 'bg-fondo font-semibold text-tinta' : ''}`
            }
          >
            <Icono nombre={icono} /> {titulo}
          </NavLink>
        ))}
        <figure className="catalogo-lateral"><img src={rutaPublica('marca/gato-libro.png')} alt="" /><figcaption>Construyendo un vocabulario sin barreras.</figcaption></figure>
        <button
          type="button"
          className="boton boton-secundario sm:ml-auto"
          onClick={() => dispatch({ type: 'autenticacion', token: null })}
        >
          <Icono nombre="salida" /> {textos.administracion.salir}
        </button>
      </nav>
      <Outlet key={estado.token} context={estado.token} />
    </div>
  );
}
