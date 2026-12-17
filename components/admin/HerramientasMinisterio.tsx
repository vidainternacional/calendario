'use client'

import { clavesMinisterio, herramientasDe, opcionesMinisterio } from '@/lib/ministerios/herramientas'

export default function HerramientasMinisterio({
  equipo, children,
}: {
  children?: React.ReactNode
  equipo?: { nombre?: string; herramientas?: unknown }
}) {
  const inicial = herramientasDe(equipo ?? {})
  return (
    <details className="border-y border-slate-200 text-slate-900">
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Herramientas del ministerio</summary>
      <input type="hidden" name="configurarHerramientas" value="1" />
      <p className="mb-2 text-xs leading-5 text-slate-600">
        Elige los accesos que aparecerán en el perfil. Los permisos de cada persona se conservan.
      </p>
      {['Equipo', 'Panel del líder'].map((titulo, i) => (
        <fieldset key={titulo} className="mb-3">
          <legend className="text-xs font-semibold text-slate-500">{titulo}</legend>
          {clavesMinisterio.slice(i ? 5 : 0, i ? undefined : 5).map((k) => (
            <label key={k + String(inicial.has(k))} className="flex min-h-11 items-center justify-between gap-3 text-sm">
              {opcionesMinisterio[k]}
              <input
                type="checkbox"
                name="herramientas"
                value={k}
                defaultChecked={inicial.has(k)}
                className="size-5 accent-indigo-700"
              />
            </label>
          ))}
        </fieldset>
      ))}
      {children}
    </details>
  )
}
