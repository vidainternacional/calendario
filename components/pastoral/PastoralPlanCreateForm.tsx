'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Loader2 } from 'lucide-react'
import { crearPlanPastoral } from '@/app/actions/planes-lectura-pastoral'
import { mostrarToast } from '@/lib/ui/toast'
import PlanBibleVersionPicker from '@/components/pastoral/PlanBibleVersionPicker'
import {PlanCover} from '@/components/biblia/PlanesLecturaSelector'
import {PlanMediaTools} from './PlanMediaTools'
import PlanArtFields from '@/components/pastoral/PlanArtFields'

export default function PastoralPlanCreateForm() {
  const router = useRouter()
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [versionBiblica,setVersionBiblica]=useState('spa_r09')
  const [art,setArt]=useState<{cover:string|null;illustration:string|null}>({cover:null,illustration:null})
  const [duracion, setDuracion] = useState<number | ''>(7)
  const [pending, startTransition] = useTransition()

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    startTransition(async () => {
      const result = await crearPlanPastoral({ titulo, descripcion, duracionDias: Number(duracion),versionBiblica,portadaImagen:art.cover,ilustracionImagen:art.illustration })
      if (result.error) {
        mostrarToast(result.error)
        return
      }
      if (result.id) router.push(`/pastoral/planes/${result.id}`)
    })
  }

  return (
    <form onSubmit={submit} onInvalid={e=>{const details=(e.target as HTMLElement).closest('details');if(details)details.open=true}} className="border-y border-slate-100 py-5">
      <section aria-label="Vista previa del plan" className="mt-6 border-y border-slate-200 py-5">
        <h2 className="mb-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">Vista previa para el lector</h2>
        <div className="mx-auto w-[154px] rounded-2xl shadow-lg">
          <PlanCover plan={{id:'',title:titulo||'Título del plan',theme:titulo,description:descripcion,total:Number(duracion),completed:0,nextDay:1,nextLabel:'Día 1',done:false,coverImage:art.cover}}/>
        </div>
        <div className="mx-auto mt-6 max-w-sm text-center">
          {art.illustration&&<img alt="Ilustración" src={art.illustration} className="mx-auto mb-3 h-14 w-24 object-contain"/>}
          <h3 className="break-words text-xl font-semibold text-slate-950">{titulo||'Título del plan'}</h3>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{descripcion||'Aquí aparecerá el objetivo del plan.'}</p>
          <p className="mt-3 text-xs font-semibold text-slate-600">{duracion||'—'} días · {versionBiblica==='spa_r09'?'Reina-Valera 1909':versionBiblica}</p>
        </div>
      </section>
      <details className="group border-b border-slate-200"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">Información del plan <ChevronDown className="size-4 group-open:rotate-180"/></summary><div className="pb-5">
      <label className="block text-sm font-bold text-slate-800">
        Tema / título del plan
        <input
          value={titulo}
          onChange={e => setTitulo(e.target.value)}
          placeholder="Ej. Encontrar paz en medio de la ansiedad"
          className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-base font-medium text-slate-900 outline-none focus:border-[#C0392B]"
          required
        />
      </label>

      <label className="mt-5 block text-sm font-bold text-slate-800">
        Objetivo del plan
        <textarea
          value={descripcion}
          onChange={e => setDescripcion(e.target.value)}
          placeholder="Explica brevemente qué aprenderá o trabajará la persona durante este plan."
          rows={4}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-base leading-6 text-slate-900 outline-none focus:border-[#C0392B]"
          required
        />
      </label>

      <div className="mt-5"><PlanMediaTools art={<PlanArtFields value={art} onChange={setArt}/>}/></div>
      <div className="mt-5"><PlanBibleVersionPicker value={versionBiblica} onChange={setVersionBiblica}/></div>
      <label className="mt-5 block text-sm font-bold text-slate-800">
        Duración necesaria
        <div className="mt-2 flex items-center gap-3">
          <input
            type="number"
            min={1}
            max={90}
            value={duracion}
            onChange={e => setDuracion(e.target.value === '' ? '' : Number(e.target.value))}
            className="h-12 w-24 rounded-xl border border-slate-200 bg-white px-3 text-base font-bold text-slate-900 outline-none focus:border-[#C0392B]"
            required
          />
          <span className="text-sm text-slate-500">días</span>
        </div>
      </label>

      </div></details>
      <details className="border-b border-slate-200 text-slate-900">
       <summary className="cursor-pointer py-4 font-semibold">Contenido de los días · {duracion}</summary>
       <p className="pb-3 text-sm text-slate-600">Crea el borrador para empezar a escribir cada día.</p>
      </details>
      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#C0392B] px-5 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Crear plan
      </button>
    </form>
  )
}
