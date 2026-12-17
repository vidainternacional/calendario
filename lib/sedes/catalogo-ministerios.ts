type Sede = { id: string; nombre: string }
type Vinculo = { ministerio_id: string; sede_id: string }

export function sedesPorMinisterio(vinculos: Vinculo[], sedes: Sede[]) {
  const sedesPorId = new Map(sedes.map(sede => [sede.id, sede]))
  const resultado = new Map<string, Sede[]>()
  for (const vinculo of vinculos) {
    const sede = sedesPorId.get(vinculo.sede_id)
    if (!sede) continue
    const lista = resultado.get(vinculo.ministerio_id) ?? []
    if (!lista.some(item => item.id === sede.id)) {
      resultado.set(vinculo.ministerio_id, [...lista, sede])
    }
  }
  return resultado
}

export function filtrarCatalogoMinisterios<T extends { id: string }>(
  ministerios: T[],
  vista: string,
  congregacion: readonly string[],
  propias: ReadonlySet<string>,
  sedes: ReadonlyMap<string, readonly Sede[]>,
): T[] {
  if (vista === 'todas') return ministerios
  return ministerios.filter(ministerio => {
    const vinculadas = sedes.get(ministerio.id) ?? []
    if (vista === 'mios') {
      return propias.has(ministerio.id) &&
        (!congregacion.length || !vinculadas.length || vinculadas.some(sede => congregacion.includes(sede.id)))
    }
    return vinculadas.some(sede => sede.id === vista)
  })
}
