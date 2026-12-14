import {safePlanArt} from './plan-art'
export const PLAN_BLOCKS_PREFIX='VIDA_PLAN_BLOCKS_V1\n'
export const MAX_BLOCK_CONTENT=200000
export type PlanContentBlock={kind:'heading'|'text'|'image'|'citation';value:string;caption?:string}
export function originalFigureIndex(value:string):number|null{const match=/^vida-figure:([0-9]|1[01])$/.exec(value);return match?Number(match[1]):null}
export function isStructuredPlan(value:unknown){return typeof value==='string'&&value.startsWith(PLAN_BLOCKS_PREFIX)}
export function decodePlanBlocks(value:unknown):PlanContentBlock[]|null{
 if(typeof value!=='string'||!value.startsWith(PLAN_BLOCKS_PREFIX)||value.length>MAX_BLOCK_CONTENT)return null
 try{const blocks=JSON.parse(value.slice(PLAN_BLOCKS_PREFIX.length));if(!Array.isArray(blocks)||blocks.length<1||blocks.length>48)return null
 for(const b of blocks){
 if(!b||!['heading','text','image','citation'].includes(b.kind)||typeof b.value!=='string'||(b.caption!==undefined&&(typeof b.caption!=='string'||b.caption.length>400)))return null
 if(b.kind==='image'){if(b.value&&!safePlanArt(b.value)&&originalFigureIndex(b.value)===null)return null}
 else if(b.value.length>(b.kind==='text'?16000:400))return null
 if(b.kind==='citation'&&b.value&&!/^\[\[[^|\]\n]{1,100}\|[A-Z0-9]{3}\|\d{1,3}\|\d{1,3}\|\d{1,3}\]\]$/.test(b.value))return null
 }
 return blocks.map(b=>({kind:b.kind,value:b.value,...(b.caption!==undefined?{caption:b.caption}:{})}))
 }catch{return null}
}
export function encodePlanBlocks(blocks:PlanContentBlock[]){return PLAN_BLOCKS_PREFIX+JSON.stringify(blocks)}
export function planBlocksComplete(value:string){const b=decodePlanBlocks(value);return Boolean(b&&b.some(x=>x.kind==='text'&&x.value.trim())&&b.every(x=>x.value.trim())&&b.filter(x=>x.kind==='citation').every(x=>{const parts=x.value.slice(2,-2).split('|');return Number(parts[2])>0&&Number(parts[3])>0&&Number(parts[4])>=Number(parts[3])}))}
export function planBlocksNarration(blocks:PlanContentBlock[]){return blocks.filter(b=>b.kind!=='image').map(b=>b.value).join('\n')}
