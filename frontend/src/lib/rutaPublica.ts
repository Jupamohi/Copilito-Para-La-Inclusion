export function rutaPublica(ruta: string) {
  const base = import.meta.env.BASE_URL;
  const limpia = ruta.replace(/^\/+/, '');
  return `${base}${limpia}`;
}
