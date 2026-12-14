'use client'
import {useState} from 'react'
import {ImagePlus,Image as ImageIcon,Trash2} from 'lucide-react'
import {safePlanArt,MAX_PLAN_ART_LENGTH} from '@/lib/biblia/plan-art'
type Art={cover:string|null;illustration:string|null}
export async function compressImage(file:File){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('Selecciona JPG, PNG o WebP de hasta 12 MB.')
 const url=URL.createObjectURL(file)
 try{
  const image=new window.Image();image.src=url;await image.decode()
  if(!image.naturalWidth||!image.naturalHeight)throw Error('Imagen inválida.')
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  if(!ctx)throw Error('No se pudo preparar la imagen.')
  for(const size of [800,600,440,320]){
   const scale=Math.min(1,size/Math.max(image.naturalWidth,image.naturalHeight))
   canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale))
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height)
   for(const quality of [0.8,0.65,0.5,0.35]){
    const result=canvas.toDataURL('image/webp',quality)
    if(result.length<=MAX_PLAN_ART_LENGTH&&safePlanArt(result))return result
    // Safari versions without WebP canvas encoding.
    ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-over'
    const jpeg=canvas.toDataURL('image/jpeg',quality)
    if(jpeg.length<=MAX_PLAN_ART_LENGTH&&safePlanArt(jpeg))return jpeg
   }
  }
  throw Error('No se pudo comprimir la imagen. Prueba con una imagen más pequeña.')
 }finally{URL.revokeObjectURL(url)}
}
export default function PlanArtFields({value,onChange}:{value:Art;onChange:(value:Art)=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('')
 const choose=async(key:keyof Art,file?:File)=>{
  if(!file||busy)return
  setBusy(true);setError('')
  try{const data=await compressImage(file);onChange({...value,[key]:data})}catch(e){setError(e instanceof Error?e.message:'No se pudo abrir la imagen.')}finally{setBusy(false)}
 }
 return <section className="space-y-3 rounded-2xl border border-slate-200 p-3">
  <div><p className="text-sm font-bold text-slate-900">Identidad visual del plan</p><p className="mt-1 text-xs leading-5 text-slate-500">Sube una carátula y una ilustración o vector opcional (PNG, JPG o WebP). Se comprimen automáticamente. Si no eliges imagen, VIDA conserva su diseño temático.</p></div>
  <div className="grid grid-cols-2 gap-3">{(['cover','illustration'] as const).map(key=><div key={key} className="min-w-0">
   <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-500">{value[key]?<img src={value[key]!} alt={key==='cover'?'Vista previa de carátula':'Vista previa de ilustración'} className="h-full w-full object-contain"/>:<ImageIcon className="h-7 w-7"/>}</div>
   <label className="mt-2 flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 text-center text-xs font-bold text-slate-800"><ImagePlus className="h-4 w-4"/>{key==='cover'?'Carátula':'Ilustración / vector'}<input disabled={busy} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={event=>{const file=event.target.files?.[0];event.target.value='';void choose(key,file)}}/></label>
   {value[key]&&<button disabled={busy} type="button" className="mt-1 flex min-h-9 items-center gap-1 text-xs font-semibold text-rose-700" onClick={()=>onChange({...value,[key]:null})}><Trash2 className="h-3.5 w-3.5"/>Quitar imagen</button>}
  </div>)}</div>
  {busy&&<p className="text-xs text-slate-500">Preparando imagen…</p>}{error&&<p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
 </section>
}
