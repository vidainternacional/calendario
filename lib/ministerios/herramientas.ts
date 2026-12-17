export const opcionesMinisterio = {
  avisos: 'Avisos',
  miembros: 'Miembros',
  solicitudes: 'Solicitudes',
  eventos: 'Próximos eventos',
  feed: 'Feed del ministerio',
  ingresos: 'Ingresos',
  programacion: 'Programar',
  ajustes: 'Ajustes y funciones',
  biblioteca: 'Biblioteca y repertorio musical',
}
export type Herramienta = keyof typeof opcionesMinisterio
export const clavesMinisterio = Object.keys(opcionesMinisterio) as Herramienta[]

// Solo decide qué herramientas presentar. La autorización sigue dependiendo del equipo y del rol.
export function herramientasDe(equipo: { nombre?: string; herramientas?: unknown }) {
  const opciones = equipo.herramientas
  const musica = /^(alabanza|danza|corros|coros)$/i.test(equipo.nombre?.trim() ?? '')
  return new Set(
    clavesMinisterio.filter((k) =>
      Array.isArray(opciones) ? opciones.includes(k) : k !== 'biblioteca' || musica,
    ),
  )
}

export function leerHerramientas(form: FormData) {
  if (!form.has('configurarHerramientas')) return undefined
  const elegidas = new Set(form.getAll('herramientas'))
  return clavesMinisterio.filter((k) => elegidas.has(k))
}
