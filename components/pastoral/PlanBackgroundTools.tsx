'use client'
import {useEffect,useId,useRef,useState,type ReactNode} from 'react'
import {ImageIcon,Palette} from 'lucide-react'
import {spring} from './CanvasTools'
import {PALETAS_PRESENTACION} from './pastoral-editor-presets'
import {construirTexturaFondo,TIPOS_TEXTURA_FONDO,planProjectPaperStyle,validatePlanProjectPaper,type PlanProjectPaper,type PaperGradient,type PaperTexture} from '@/lib/biblia/plan-project-paper'

type SavedGradient={id:string;label:string;paper:Extract<PlanProjectPaper,{kind:'gradient'}>}
const key='vida-planes-degradados-personales'
const rueda='conic-gradient(#ef4444,#f59e0b,#eab308,#22c55e,#06b6d4,#3b82f6,#8b5cf6,#d946ef,#ef4444)'
type FondoSection='color'|'textura'|'efecto'
const flats=PALETAS_PRESENTACION.filter(p=>p.id.startsWith('fondo-flat-')).slice(0,10)
const gradients=PALETAS_PRESENTACION.filter(p=>p.id.startsWith('fondo-gradient-')).slice(0,20)
const textures=PALETAS_PRESENTACION.filter(p=>p.id.startsWith('fondo-texture-')).slice(0,20)

export function PlanBackgroundTools({background,onBackgroundChange,library}:{background?:PlanProjectPaper;onBackgroundChange:(next:PlanProjectPaper|undefined)=>void;library?:ReactNode}){
  const panelId=useId()
  const imageControl=useRef<HTMLButtonElement>(null)
  const imagePanel=useRef<HTMLElement>(null)
  const [selectorImagenesAbierto, setSelectorImagenesAbierto] = useState(false)
  const [selectorTemasAbierto, setSelectorTemasAbierto] = useState(false)
  const [tonoFondoPersonalizado, setTonoFondoPersonalizado] = useState(260)
  const [saturacionFondoPersonalizado, setSaturacionFondoPersonalizado] = useState(70)
  const [luminosidadFondoPersonalizado, setLuminosidadFondoPersonalizado] = useState(52)
  const [tipoTexturaFondoPersonalizado, setTipoTexturaFondoPersonalizado] = useState<PaperTexture>('diagonal')
  const [selectorDegradadosAbierto, setSelectorDegradadosAbierto] = useState(false)
  const [fondoSection,setFondoSection]=useState<FondoSection|null>(null)
  const [tipoDegradadoPersonalizado, setTipoDegradadoPersonalizado] = useState<PaperGradient>('lineal')
  const [anguloDegradadoPersonalizado, setAnguloDegradadoPersonalizado] = useState(135)
  const [tonoDegradadoDos, setTonoDegradadoDos] = useState(40)
  const [saturacionDegradadoDos, setSaturacionDegradadoDos] = useState(78)
  const [luminosidadDegradadoDos, setLuminosidadDegradadoDos] = useState(58)
  const [degradadosGuardados, setDegradadosGuardados] = useState<SavedGradient[]>([])

  useEffect(()=>{
   try{
    const stored:unknown=JSON.parse(localStorage.getItem(key)??'[]')
    if(Array.isArray(stored))setDegradadosGuardados(stored.flatMap(item=>{
     const paper=validatePlanProjectPaper(item?.paper)
     return paper?.kind==='gradient'&&typeof item.id==='string'&&typeof item.label==='string'?[{id:item.id,label:item.label,paper}]:[]
    }).slice(-24))
   }catch{}
  },[])
  useEffect(()=>{
   if(selectorImagenesAbierto&&imagePanel.current)spring(imagePanel.current,imageControl.current)
  },[selectorImagenesAbierto])
  const colorUno={h:tonoFondoPersonalizado,s:saturacionFondoPersonalizado,l:luminosidadFondoPersonalizado}
  const colorDos={h:tonoDegradadoDos,s:saturacionDegradadoDos,l:luminosidadDegradadoDos}
  const plano:PlanProjectPaper={kind:'flat',color:colorUno}
  const degradadoRueda:PlanProjectPaper={kind:'gradient',type:'lineal',angle:135,from:colorUno,to:{h:(colorUno.h+180)%360,s:Math.max(35,colorUno.s-10),l:Math.min(78,colorUno.l+12)}}
  const textura:PlanProjectPaper={kind:'texture',color:colorUno,texture:tipoTexturaFondoPersonalizado}
  const gradiente:SavedGradient['paper']={kind:'gradient',type:tipoDegradadoPersonalizado,angle:anguloDegradadoPersonalizado,from:colorUno,to:colorDos}
  const fondoPersonalizadoPlano=planProjectPaperStyle(plano).background
  const fondoPersonalizadoDegradado=planProjectPaperStyle(degradadoRueda).background
  const fondoPersonalizadoTextura=planProjectPaperStyle(textura).background
  const fondoDegradadoPersonalizado=planProjectPaperStyle(gradiente).background
  const colorDegradadoUno=fondoPersonalizadoPlano
  const colorDegradadoDos=planProjectPaperStyle({kind:'flat',color:colorDos}).background
  const guardarDegradadoPersonalizado=()=>{
   const lista=[...degradadosGuardados,{id:'personal-'+Date.now(),label:'Degradado personal '+(degradadosGuardados.length+1),paper:gradiente}].slice(-24)
   setDegradadosGuardados(lista)
   try{localStorage.setItem(key,JSON.stringify(lista))}catch{}
  }
  const fondoActivo=JSON.stringify(validatePlanProjectPaper(background))
  const seleccionado=(paper:PlanProjectPaper)=>fondoActivo===JSON.stringify(validatePlanProjectPaper(paper))
  const alternar=(paper:PlanProjectPaper)=>onBackgroundChange(seleccionado(paper)?undefined:paper)
  const muestras=[...flats,...gradients].map(p=>({id:p.id,label:p.label,paper:{kind:'palette',id:p.id} as PlanProjectPaper})).concat(degradadosGuardados,textures.map(p=>({id:p.id,label:p.label,paper:{kind:'palette',id:p.id} as PlanProjectPaper})))

    return <div className="pastoral-panel-content grid gap-3 pb-3 pt-1">
      <div className="grid grid-cols-3 gap-1.5" aria-label="Acciones de fondo">
        <button type="button" onClick={() => { setFondoSection(null); setSelectorDegradadosAbierto((abierto) => !abierto); setSelectorImagenesAbierto(false); setSelectorTemasAbierto(false) }} className={`grid min-h-[68px] place-items-center gap-1 rounded-2xl border bg-white px-1 py-2 text-center ${selectorDegradadosAbierto ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200'}`} aria-expanded={selectorDegradadosAbierto} aria-controls={panelId+'-degradados'}>
          <span className="h-8 w-8 rounded-full border border-white shadow-sm" style={{ background: fondoDegradadoPersonalizado }} />
          <span className="text-[9px] font-black leading-tight text-slate-700">Degradados y fondos</span>
        </button>
        <button ref={imageControl} type="button" onClick={() => { setSelectorImagenesAbierto((abierto) => !abierto); setSelectorDegradadosAbierto(false); setSelectorTemasAbierto(false) }} className={`grid min-h-[68px] place-items-center gap-1 rounded-2xl border bg-white px-1 py-2 text-center ${selectorImagenesAbierto ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200'}`} aria-expanded={selectorImagenesAbierto} aria-controls={panelId+'-imagenes'}>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600"><ImageIcon className="h-4 w-4" /></span>
          <span className="text-[9px] font-black leading-tight text-slate-700">Imágenes</span>
        </button>
        <button type="button" onClick={() => { setSelectorTemasAbierto((abierto) => !abierto); setSelectorDegradadosAbierto(false); setSelectorImagenesAbierto(false) }} className={`grid min-h-[68px] place-items-center gap-1 rounded-2xl border bg-white px-1 py-2 text-center ${selectorTemasAbierto ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200'}`} aria-expanded={selectorTemasAbierto} aria-controls={panelId+'-temas'}>
          <span className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-gradient-to-br from-indigo-500 via-rose-400 to-amber-300 text-white shadow-sm"><Palette className="h-4 w-4" /></span>
          <span className="text-[9px] font-black leading-tight text-slate-700">Temas</span>
        </button>
      </div>

      {selectorTemasAbierto && <section id={panelId+'-temas'} className="grid gap-3 rounded-2xl border border-slate-200 bg-white/80 px-3 py-3">
        <div className="px-1 text-[10px] font-black text-slate-500">Temas de color</div>
        <div className="grid grid-cols-3 gap-x-2 gap-y-3" aria-label="Temas de color en filas de tres">
          {PALETAS_PRESENTACION.map((paleta) => {const paper={kind:'palette',id:paleta.id,theme:true} as const;return <button key={paleta.id} type="button" aria-pressed={seleccionado(paper)} onClick={() => alternar(paper)} className="group grid min-w-0 gap-1 text-center" aria-label={`Aplicar tema ${paleta.label}`}><span className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-slate-200 group-aria-pressed:ring-2 group-aria-pressed:ring-indigo-600 group-aria-pressed:ring-offset-2" style={{ background: paleta.fondo, color: paleta.titulo }}><i className="absolute left-[10%] top-[35%] h-[5px] w-[68%] rounded-full bg-current opacity-90" /><i className="absolute left-[10%] top-[61%] h-[3px] w-[46%] rounded-full bg-current opacity-55" /></span><span className="truncate px-1 text-[11px] font-semibold text-slate-700">{paleta.label}</span></button>})}
        </div>
      </section>}

      {selectorDegradadosAbierto && <section id={panelId+'-degradados'} className="grid gap-3" aria-label="Degradados y fondos">
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Controles de degradados y fondos">
          {([
            ['color','Rueda de color',rueda],
            ['textura','Tipos de textura',fondoPersonalizadoTextura],
            ['efecto','Efectos de degradado',fondoDegradadoPersonalizado],
          ] as const).map(([id,label,muestra])=>(
            <button key={id} type="button" aria-expanded={fondoSection===id} aria-controls={panelId+'-'+id} onClick={()=>setFondoSection(open=>open===id?null:id)} className={'grid min-h-11 min-w-0 justify-items-center gap-1 py-1 text-center text-[10px] font-bold leading-tight '+(fondoSection===id?'text-indigo-700':'text-slate-700')}>
              <span aria-hidden="true" className={'grid size-11 place-items-center rounded-full border-2 shadow-sm '+(fondoSection===id?'border-indigo-600 ring-2 ring-indigo-100':'border-white ring-1 ring-slate-200')} style={{background:muestra}}>
                {id==='color'&&<span className="size-4 rounded-full border-2 border-white" style={{background:fondoPersonalizadoPlano}}/>}
              </span>
              {label}
            </button>
          ))}
        </div>
      {fondoSection==='color'&&<section id={panelId+'-color'} aria-label="Rueda de color" className="grid min-w-0 gap-3 rounded-2xl border border-slate-200 bg-white/80 px-3 py-3">
        <div className="grid grid-cols-[64px_1fr] items-center gap-3">
          <div className="grid h-16 w-16 place-items-center rounded-full border border-slate-200" style={{ background: rueda }}><span className="h-7 w-7 rounded-full border-[3px] border-white shadow" style={{ background: fondoPersonalizadoPlano }} /></div>
          <div className="grid gap-2">
            <label className="grid gap-1 text-[10px] font-bold text-slate-500">Tono · {tonoFondoPersonalizado}°<input type="range" min="0" max="359" value={tonoFondoPersonalizado} onInput={(event) => setTonoFondoPersonalizado(Number(event.currentTarget.value))} onChange={(event) => setTonoFondoPersonalizado(Number(event.currentTarget.value))} className="w-full accent-indigo-600" style={{ background: 'linear-gradient(90deg,#ef4444,#f59e0b,#eab308,#22c55e,#06b6d4,#3b82f6,#8b5cf6,#d946ef,#ef4444)' }} /></label>
            <label className="grid gap-1 text-[10px] font-bold text-slate-500">Saturación · {saturacionFondoPersonalizado}%<input type="range" min="0" max="100" value={saturacionFondoPersonalizado} onInput={(event) => setSaturacionFondoPersonalizado(Number(event.currentTarget.value))} onChange={(event) => setSaturacionFondoPersonalizado(Number(event.currentTarget.value))} className="w-full accent-indigo-600" style={{ background: `linear-gradient(90deg,hsl(${tonoFondoPersonalizado},0%,${luminosidadFondoPersonalizado}%),hsl(${tonoFondoPersonalizado},100%,${luminosidadFondoPersonalizado}%))` }} /></label>
            <label className="grid gap-1 text-[10px] font-bold text-slate-500">Luminosidad · {luminosidadFondoPersonalizado}%<input type="range" min="8" max="92" value={luminosidadFondoPersonalizado} onInput={(event) => setLuminosidadFondoPersonalizado(Number(event.currentTarget.value))} onChange={(event) => setLuminosidadFondoPersonalizado(Number(event.currentTarget.value))} className="w-full accent-indigo-600" style={{ background: `linear-gradient(90deg,hsl(${tonoFondoPersonalizado},${saturacionFondoPersonalizado}%,8%),hsl(${tonoFondoPersonalizado},${saturacionFondoPersonalizado}%,50%),hsl(${tonoFondoPersonalizado},${saturacionFondoPersonalizado}%,92%))` }} /></label>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" aria-pressed={seleccionado(plano)} onClick={() => alternar(plano)} className="grid gap-1 rounded-xl border border-slate-200 bg-white p-2 text-[10px] font-bold text-slate-600 aria-pressed:border-indigo-600 aria-pressed:bg-indigo-50 aria-pressed:ring-2 aria-pressed:ring-indigo-600"><span className="mx-auto h-8 w-8 rounded-full border border-slate-200" style={{ background: fondoPersonalizadoPlano }} />Plano</button>
          <button type="button" aria-pressed={seleccionado(degradadoRueda)} onClick={() => alternar(degradadoRueda)} className="grid gap-1 rounded-xl border border-slate-200 bg-white p-2 text-[10px] font-bold text-slate-600 aria-pressed:border-indigo-600 aria-pressed:bg-indigo-50 aria-pressed:ring-2 aria-pressed:ring-indigo-600"><span className="mx-auto h-8 w-8 rounded-full border border-slate-200" style={{ background: fondoPersonalizadoDegradado }} />Degradado</button>
          <button type="button" aria-pressed={seleccionado(textura)} onClick={() => alternar(textura)} className="grid gap-1 rounded-xl border border-slate-200 bg-white p-2 text-[10px] font-bold text-slate-600 aria-pressed:border-indigo-600 aria-pressed:bg-indigo-50 aria-pressed:ring-2 aria-pressed:ring-indigo-600"><span className="mx-auto h-8 w-8 rounded-full border border-slate-200" style={{ background: fondoPersonalizadoTextura }} />Textura</button>
        </div>
      </section>}
      {fondoSection==='textura'&&<section id={panelId+'-textura'} aria-label="Tipos de textura" className="grid min-w-0 gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-3">
          <div className="flex touch-pan-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Tipos de textura personalizados">
            {TIPOS_TEXTURA_FONDO.map((tipo) => {
              const fondoMuestra = construirTexturaFondo(tipo.id, tonoFondoPersonalizado, saturacionFondoPersonalizado, luminosidadFondoPersonalizado)
              const activa = tipoTexturaFondoPersonalizado === tipo.id
              return <button key={tipo.id} type="button" onClick={() => setTipoTexturaFondoPersonalizado(tipo.id)} aria-pressed={activa} className={`grid w-14 shrink-0 justify-items-center gap-1 text-[9px] font-bold ${activa ? 'text-indigo-700' : 'text-slate-600'}`}><span className={`h-11 w-11 rounded-full border-2 ${activa ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-200'}`} style={{ background: fondoMuestra }} />{tipo.label}</button>
            })}
          </div>
          <button type="button" aria-pressed={seleccionado(textura)} onClick={() => alternar(textura)} className="min-h-10 rounded-full bg-indigo-600 px-4 text-xs font-black text-[#ffffff] aria-pressed:ring-2 aria-pressed:ring-indigo-600 aria-pressed:ring-offset-2">Aplicar textura · {TIPOS_TEXTURA_FONDO.find((tipo) => tipo.id === tipoTexturaFondoPersonalizado)?.label}</button>
      </section>}

      {fondoSection==='efecto'&&<section id={panelId+'-efecto'} aria-label="Crear degradado" className="grid gap-3 rounded-2xl border border-slate-200 bg-white/80 px-3 py-3">
        <div className="flex items-center gap-3">
          <span className="h-14 w-14 shrink-0 rounded-full border-2 border-white shadow ring-1 ring-slate-200" style={{ background: fondoDegradadoPersonalizado }} />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black text-slate-500">Efecto de degradado</div>
            <div className="mt-2 flex gap-2">
              {(['lineal', 'radial', 'conico'] as PaperGradient[]).map((tipo) => <button key={tipo} type="button" onClick={() => setTipoDegradadoPersonalizado(tipo)} className={`h-9 w-9 rounded-full border text-[9px] font-black ${tipoDegradadoPersonalizado === tipo ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600'}`} aria-pressed={tipoDegradadoPersonalizado === tipo} title={tipo === 'lineal' ? 'Lineal' : tipo === 'radial' ? 'Radial' : 'Cónico'}>{tipo === 'lineal' ? 'L' : tipo === 'radial' ? 'R' : 'C'}</button>)}
            </div>
          </div>
        </div>
        <label className="grid gap-1 text-[10px] font-bold text-slate-500">Dirección · {anguloDegradadoPersonalizado}°<input type="range" min="0" max="359" value={anguloDegradadoPersonalizado} onInput={(event) => setAnguloDegradadoPersonalizado(Number(event.currentTarget.value))} onChange={(event) => setAnguloDegradadoPersonalizado(Number(event.currentTarget.value))} className="w-full accent-indigo-600" /></label>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2 rounded-xl border border-slate-100 p-2"><strong className="text-[10px] text-slate-600">Color 1</strong><span className="mx-auto h-9 w-9 rounded-full border border-slate-200" style={{ background: colorDegradadoUno }} /><small className="text-center text-[9px] text-slate-400">Usa el color de la Rueda</small></div>
          <div className="grid gap-2 rounded-xl border border-slate-100 p-2"><strong className="text-[10px] text-slate-600">Color 2</strong><span className="mx-auto h-9 w-9 rounded-full border border-slate-200" style={{ background: colorDegradadoDos }} /><label className="text-[9px] font-bold text-slate-500">Tono<input type="range" min="0" max="359" value={tonoDegradadoDos} onInput={(e) => setTonoDegradadoDos(Number(e.currentTarget.value))} onChange={(e) => setTonoDegradadoDos(Number(e.currentTarget.value))} className="w-full accent-indigo-600" /></label><label className="text-[9px] font-bold text-slate-500">Saturación<input type="range" min="0" max="100" value={saturacionDegradadoDos} onInput={(e) => setSaturacionDegradadoDos(Number(e.currentTarget.value))} onChange={(e) => setSaturacionDegradadoDos(Number(e.currentTarget.value))} className="w-full accent-indigo-600" /></label><label className="text-[9px] font-bold text-slate-500">Luminosidad<input type="range" min="8" max="92" value={luminosidadDegradadoDos} onInput={(e) => setLuminosidadDegradadoDos(Number(e.currentTarget.value))} onChange={(e) => setLuminosidadDegradadoDos(Number(e.currentTarget.value))} className="w-full accent-indigo-600" /></label></div>
        </div>
        <div className="grid grid-cols-2 gap-2"><button type="button" aria-pressed={seleccionado(gradiente)} onClick={() => alternar(gradiente)} className="min-h-10 rounded-full bg-indigo-600 px-3 text-xs font-black text-[#ffffff] aria-pressed:ring-2 aria-pressed:ring-indigo-600 aria-pressed:ring-offset-2">Aplicar</button><button type="button" onClick={guardarDegradadoPersonalizado} className="min-h-10 rounded-full border border-indigo-200 bg-indigo-50 px-3 text-xs font-black text-indigo-700">Guardar en galería</button></div>
      </section>}
    <div className="pastoral-background-grid" aria-label="Galería de fondos">
      {muestras.map(muestra=><button key={muestra.id} type="button" aria-pressed={seleccionado(muestra.paper)} onClick={()=>alternar(muestra.paper)} className="group pastoral-background-swatch" aria-label={'Aplicar fondo '+muestra.label} title={muestra.label}><span className="!aspect-square !h-auto group-aria-pressed:ring-2 group-aria-pressed:ring-indigo-600 group-aria-pressed:ring-offset-2" style={planProjectPaperStyle(muestra.paper)}/></button>)}
    </div>
    {background&&<button type="button" onClick={()=>onBackgroundChange(undefined)} className="min-h-10 rounded-full border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700">Quitar fondo</button>}
      </section>}


    {selectorImagenesAbierto && <section ref={imagePanel} id={panelId+'-imagenes'} className="grid gap-3 rounded-2xl border border-slate-200 bg-white/80 px-3 py-3">{library??<p className="text-[10px] text-slate-400">No hay imágenes disponibles todavía.</p>}</section>}

  </div>
}
