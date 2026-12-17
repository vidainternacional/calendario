import type { CSSProperties } from 'react'
import { PALETAS_PRESENTACION } from '@/components/pastoral/pastoral-editor-presets'
import { safePlanArt } from './plan-art'
import { planFigures } from './plan-figures'

export type PaperTexture = 'diagonal' | 'puntos' | 'cuadricula' | 'lino' | 'rayas' | 'cruzada'
export const TIPOS_TEXTURA_FONDO: Array<{ id: PaperTexture; label: string }> = [
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'puntos', label: 'Puntos' },
  { id: 'cuadricula', label: 'Cuadrícula' },
  { id: 'lino', label: 'Lino' },
  { id: 'rayas', label: 'Rayas' },
  { id: 'cruzada', label: 'Cruzada' },
]

export function construirTexturaFondo(tipo: PaperTexture, tono: number, saturacion: number, luminosidad: number) {
  const complementario = (tono + 180) % 360
  const tinta = `hsla(${complementario}, ${saturacion}%, ${Math.max(20, luminosidad - 14)}%, .18)`
  const tintaSuave = `hsla(${tono}, ${Math.max(20, saturacion - 18)}%, ${Math.max(16, luminosidad - 18)}%, .10)`
  const base = `linear-gradient(hsl(${tono}, ${Math.max(24, saturacion - 22)}%, ${Math.min(90, luminosidad + 22)}%),hsl(${tono}, ${Math.max(28, saturacion - 12)}%, ${Math.max(18, luminosidad - 8)}%))`
  if (tipo === 'puntos') return `radial-gradient(circle,${tinta} 0 1.5px,transparent 1.6px) 0 0 / 10px 10px,${base}`
  if (tipo === 'cuadricula') return `repeating-linear-gradient(0deg,${tinta} 0 1px,transparent 1px 12px),repeating-linear-gradient(90deg,${tinta} 0 1px,transparent 1px 12px),${base}`
  if (tipo === 'lino') return `repeating-linear-gradient(0deg,${tinta} 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,${tintaSuave} 0 1px,transparent 1px 6px),${base}`
  if (tipo === 'rayas') return `repeating-linear-gradient(90deg,${tinta} 0 3px,transparent 3px 14px),${base}`
  if (tipo === 'cruzada') return `repeating-linear-gradient(45deg,${tinta} 0 1px,transparent 1px 10px),repeating-linear-gradient(-45deg,${tintaSuave} 0 1px,transparent 1px 10px),${base}`
  return `repeating-linear-gradient(135deg,${tinta} 0 2px,transparent 2px 11px),${base}`
}

export type PaperGradient = 'lineal'|'radial'|'conico'
export type PaperColor = {h:number;s:number;l:number}
export type PlanProjectPaper =
 | {kind:'palette';id:string;theme?:boolean}
 | {kind:'flat';color:PaperColor}
 | {kind:'texture';color:PaperColor;texture:PaperTexture}
 | {kind:'gradient';type:PaperGradient;angle:number;from:PaperColor;to:PaperColor}
 | {kind:'photo';image:string}
const paletteById=new Map(PALETAS_PRESENTACION.map(p=>[p.id,p]))
const bounded=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const color=(v:unknown):PaperColor|undefined=>record(v)&&bounded(v.h,0,359)&&bounded(v.s,0,100)&&bounded(v.l,0,100)?{h:v.h,s:v.s,l:v.l}:undefined
const gradientType=(v:unknown):v is PaperGradient=>v==='lineal'||v==='radial'||v==='conico'
function textureType(v:unknown):v is PaperTexture{return TIPOS_TEXTURA_FONDO.some(t=>t.id===v)}
export function planProjectFigureIndex(value:string):number|null {
 const match=/^vida-figure:(0|[1-9][0-9]*)$/.exec(value)
 if(!match)return null
 const index=Number(match[1])
 return index<planFigures.length?index:null
}
export function validatePlanProjectPaper(v:unknown):PlanProjectPaper|undefined{
 if(!record(v))return
 const c=color(v.color), from=color(v.from), to=color(v.to)
 if(v.kind==='palette'&&typeof v.id==='string'&&paletteById.has(v.id))return {kind:'palette',id:v.id,...(v.theme===true?{theme:true}:{})}
 if(v.kind==='flat'&&c)return {kind:'flat',color:c}
 if(v.kind==='texture'&&c&&textureType(v.texture))return {kind:'texture',color:c,texture:v.texture}
 if(v.kind==='gradient'&&from&&to&&gradientType(v.type)&&bounded(v.angle,0,359))return {kind:'gradient',type:v.type,angle:v.angle,from,to}
 if(v.kind==='photo'&&typeof v.image==='string'&&(safePlanArt(v.image)||planProjectFigureIndex(v.image)!==null))return {kind:'photo',image:v.image}
}
const hsl=({h,s,l}:PaperColor)=>`hsl(${h}, ${s}%, ${l}%)`
export function planProjectPaperStyle(paper:PlanProjectPaper|undefined):CSSProperties{
 const p=validatePlanProjectPaper(paper)
 if(!p)return {}
 if(p.kind==='palette'){
  const palette=paletteById.get(p.id)!
  return {background:palette.fondo,color:palette.texto}
 }
 if(p.kind==='flat')return {background:hsl(p.color)}
 if(p.kind==='texture')return {background:construirTexturaFondo(p.texture,p.color.h,p.color.s,p.color.l)}
 if(p.kind==='photo')return safePlanArt(p.image)?{backgroundImage:`url("${p.image}")`,backgroundSize:'cover',backgroundPosition:'center'}:{}
 const a=hsl(p.from), b=hsl(p.to)
 return {background:p.type==='radial'?`radial-gradient(circle,${a} 0%,${b} 100%)`:p.type==='conico'?`conic-gradient(from ${p.angle}deg,${a},${b},${a})`:`linear-gradient(${p.angle}deg,${a} 0%,${b} 100%)`}
}
