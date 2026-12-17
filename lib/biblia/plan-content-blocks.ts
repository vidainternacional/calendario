import {safePlanArt} from './plan-art'
import {validatePlanProjectPaper,type PlanProjectPaper} from './plan-project-paper'
export const PLAN_BLOCKS_PREFIX='VIDA_PLAN_BLOCKS_V1\n'
export const MAX_BLOCK_CONTENT=200000
export const MAX_PLAN_PAGES=60
export const MAX_PLAN_BLOCKS_PER_PAGE=48
export const MAX_PLAN_TEXT_HEIGHT=720
// Longitud UTF-16, máscara de estilo y tamaño del tramo.
export type PlanRun=[number,number,number]
export function planRunStyle([,flags,size]:PlanRun){
 return {fontSize:[0,.7,.82,1,1.125,1.5,2,3][size]+'em',fontWeight:flags&1?700:undefined,fontStyle:flags&2?'italic':undefined,textDecoration:flags&4?'underline':undefined,fontFamily:flags&8?'Georgia,serif':undefined}
}
export const PLAN_TEXT_COLORS=['#0f172a','#ffffff','#334155','#7f1d1d','#14532d','#1e3a8a','#5b2733','#3a2144'] as const
export type PlanTextRun=[number,number,number,0|1,number]
export function slicePlanTextRuns<T extends PlanRun|PlanTextRun>(runs:readonly T[]|undefined,start:number,end:number):T[]|undefined{
 let pos=0
 return runs?.flatMap(run=>{
  const count=Math.min(end,pos+run[0])-Math.max(start,pos)
  pos+=run[0]
  return count>0?[[count,...run.slice(1)] as T]:[]
 })
}
export const PLAN_PASTORAL_FONTS={
 'Inter':'var(--font-geist-sans), Arial, sans-serif',
 'Avenir Next':'"Avenir Next", Arial, sans-serif',
 Futura:'Futura, "Trebuchet MS", sans-serif',
 'Helvetica Neue':'"Helvetica Neue", Helvetica, Arial, sans-serif',
 'Trebuchet MS':'"Trebuchet MS", Arial, sans-serif',
 'Arial Black':'"Arial Black", Arial, sans-serif',
 Didot:'Didot, Georgia, serif',
 Baskerville:'Baskerville, Georgia, serif',
 Georgia:'Georgia, serif',
 'Palatino Linotype':'"Palatino Linotype", Palatino, Georgia, serif',
 Garamond:'Garamond, Georgia, serif',
 'Times New Roman':'"Times New Roman", Times, serif',
 'Courier New':'"Courier New", monospace',
 'Lucida Console':'"Lucida Console", "Courier New", monospace',
 Impact:'Impact, "Arial Black", sans-serif',
} as const
export type PlanPastoralFont=keyof typeof PLAN_PASTORAL_FONTS
export const PLAN_FONTS={default:undefined,modern:'Arial, Helvetica, sans-serif',human:'Verdana, Geneva, sans-serif',editorial:'Georgia, serif',classic:'"Times New Roman", Times, serif',mono:'"Courier New", monospace'} as const
export type PlanFont=keyof typeof PLAN_FONTS
export const PLAN_PAPER={
 blanco:{label:'Blanco',style:{background:'#ffffff'}},
 marfil:{label:'Marfil',style:{background:'#fffbeb'}},
 lino:{label:'Lino',style:{background:'#f8f3e9 repeating-linear-gradient(45deg,transparent 0 7px,#92400e09 7px 8px)'}},
 cielo:{label:'Cielo',style:{background:'linear-gradient(#eef5ff,#ffffff 17rem)'}},
} as const
export type PlanPaper=keyof typeof PLAN_PAPER
export const PLAN_TEXT_ROLES={titulo:{label:'Título',fontSize:'1.7rem',fontWeight:800,lineHeight:1.2},subtitulo:{label:'Subtítulo',fontSize:'1.28rem',fontWeight:700,lineHeight:1.35},cuerpo:{label:'Cuerpo',fontSize:undefined,fontWeight:undefined,lineHeight:1.85}} as const
export type PlanTextRole=keyof typeof PLAN_TEXT_ROLES
export const PLAN_LINE_SPACING={compact:1.45,normal:1.85,open:2.15} as const
export type PlanLineSpacing=keyof typeof PLAN_LINE_SPACING
export const isPlanPaperColor=(value:unknown):value is string=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)
export function planPaperStyle(paper:PlanPaper|undefined,colors:readonly string[]|undefined){
 if(!colors?.length||!colors.every(isPlanPaperColor))return PLAN_PAPER[paper??'blanco'].style
 // Turn selected hues into light paper tones, preserving contrast with dark body text.
 const tinted=colors.map(color=>'#'+[1,3,5].map(i=>Math.round(255*.78+parseInt(color.slice(i,i+2),16)*.22).toString(16).padStart(2,'0')).join(''))
 return {background:tinted.length===2?'linear-gradient(145deg,'+tinted.join(',')+')':tinted[0]}
}
export type PlanFreePosition={x:number;y:number}
export const PLAN_LAYER_COLORS={rose:{label:'Rosa',hex:'#e11d48'},amber:{label:'Ámbar',hex:'#b45309'},green:{label:'Verde',hex:'#15803d'},cyan:{label:'Cian',hex:'#0e7490'},blue:{label:'Azul',hex:'#2563eb'},violet:{label:'Violeta',hex:'#7c3aed'}} as const
export type PlanLayerColor=keyof typeof PLAN_LAYER_COLORS
export const MAX_PLAN_LAYER_LABEL=48
export type PlanContentBlock={page?:number;pageCount?:number;freePosition?:PlanFreePosition;freeNatural?:true;layerGroup?:string;layerLabel?:string;layerColor?:PlanLayerColor;kind:'heading'|'text'|'image'|'citation';value:string;caption?:string;font?:PlanFont;pastoralFont?:PlanPastoralFont;textRole?:PlanTextRole;paper?:PlanPaper;paperColors?:string[];projectPaper?:PlanProjectPaper;paragraphGap?:number;minHeight?:number;layerHidden?:true;layerLocked?:true;lineSpacing?:PlanLineSpacing;width?:number;left?:number;runs?:PlanRun[];textRuns?:PlanTextRun[];justify?:true;list?:'bullet'|'number';textLineHeight?:number;align?:'left'|'right'|'center';imageSize?:'small'|'medium'|'large'}
// Una cita incrustada conserva su propia identidad por posición dentro del texto.
export function planInlineCitationLayers(block:PlanContentBlock){
 if(block.kind!=='text')return []
 return Array.from(block.value.matchAll(/\[\[([^|\]\n]+)\|[A-Z0-9]{3}\|(\d{1,3})\|(\d{1,3})\|(\d{1,3})\]\]/g)).flatMap(match=>{
  const [,label,chapter,start,end]=match
  const from=match.index
  return from!==undefined&&Number(chapter)>0&&Number(start)>0&&Number(end)>=Number(start)?[{label,from,to:from+match[0].length,token:match[0]}]:[]
 })
}
export function removePlanInlineCitation(block:PlanContentBlock,from:number){
 const citation=planInlineCitationLayers(block).find(layer=>layer.from===from)
 if(block.layerLocked||!citation)return block
 const trim=<T extends PlanRun|PlanTextRun>(runs:readonly T[]|undefined)=>
  runs&&[...(slicePlanTextRuns(runs,0,citation.from)??[]),...(slicePlanTextRuns(runs,citation.to,block.value.length)??[])]
 return {...block,value:block.value.slice(0,citation.from)+block.value.slice(citation.to),runs:trim(block.runs),textRuns:trim(block.textRuns)}
}
export function originalFigureIndex(value:string):number|null{const match=/^vida-figure:([0-9]|[1-5][0-9])$/.exec(value);return match?Number(match[1]):null}
export function isStructuredPlan(value:unknown){return typeof value==='string'&&value.startsWith(PLAN_BLOCKS_PREFIX)}
export function decodePlanBlocks(value:unknown):PlanContentBlock[]|null{
 if(typeof value!=='string'||!value.startsWith(PLAN_BLOCKS_PREFIX)||value.length>MAX_BLOCK_CONTENT)return null
 try{const blocks=JSON.parse(value.slice(PLAN_BLOCKS_PREFIX.length));if(!Array.isArray(blocks)||blocks.length<1||blocks.length>MAX_PLAN_PAGES*MAX_PLAN_BLOCKS_PER_PAGE)return null
 const pageCount=blocks[0]?.pageCount??1
 if(!Number.isInteger(pageCount)||pageCount<1||pageCount>MAX_PLAN_PAGES)return null
 const counts=new Map<number,number>()
 for(const [i,b] of blocks.entries()){
 if(!b||!['heading','text','image','citation'].includes(b.kind)||typeof b.value!=='string'||(b.caption!==undefined&&(typeof b.caption!=='string'||b.caption.length>400)))return null
 if(b.pageCount!==undefined&&(i!==0||b.pageCount!==pageCount))return null
 const page=b.page??1
 if((b.page!==undefined&&typeof b.page!=='number')||!Number.isInteger(page)||page<1||page>pageCount)return null
 const count=(counts.get(page)??0)+1
 if(count>MAX_PLAN_BLOCKS_PER_PAGE)return null
 counts.set(page,count)
 if(b.paper!==undefined&&(typeof b.paper!=='string'||!Object.prototype.hasOwnProperty.call(PLAN_PAPER,b.paper)))return null
 if(b.paperColors!==undefined&&(!Array.isArray(b.paperColors)||b.paperColors.length<1||b.paperColors.length>2||!b.paperColors.every(isPlanPaperColor)))return null
 if(b.projectPaper!==undefined&&!validatePlanProjectPaper(b.projectPaper))return null
 if(b.layerHidden!==undefined&&b.layerHidden!==true||b.layerLocked!==undefined&&b.layerLocked!==true)return null
 if(b.lineSpacing!==undefined&&(b.kind!=='text'||typeof b.lineSpacing!=='string'||!Object.prototype.hasOwnProperty.call(PLAN_LINE_SPACING,b.lineSpacing)))return null
 if(b.font!==undefined&&(b.kind!=='text'||typeof b.font!=='string'||!Object.prototype.hasOwnProperty.call(PLAN_FONTS,b.font)))return null
 if(b.pastoralFont!==undefined&&(b.kind!=='text'||typeof b.pastoralFont!=='string'||!Object.prototype.hasOwnProperty.call(PLAN_PASTORAL_FONTS,b.pastoralFont)))return null
 if(b.imageSize!==undefined&&(b.kind!=='image'||!['small','medium','large'].includes(b.imageSize)))return null
 if(b.width!==undefined||b.left!==undefined){
  if(!['image','text'].includes(b.kind)||!Number.isInteger(b.width)||!Number.isInteger(b.left)||b.width<20||b.width>100||b.left<0||b.width+b.left>100)return null
 }
 if(b.align!==undefined&&!['left','center','right'].includes(b.align))return null
 if(b.layerLabel!==undefined&&(typeof b.layerLabel!=='string'||!b.layerLabel.trim()||b.layerLabel.length>MAX_PLAN_LAYER_LABEL||/[\u0000-\u001f\u007f]/.test(b.layerLabel)))return null
 if(b.layerColor!==undefined&&(typeof b.layerColor!=='string'||!Object.hasOwn(PLAN_LAYER_COLORS,b.layerColor)))return null
 if(b.layerGroup!==undefined&&(typeof b.layerGroup!=='string'||!/^[A-Za-z0-9_-]{1,64}$/.test(b.layerGroup)))return null
 if(b.freePosition!==undefined){
  const p=b.freePosition
  if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.x!=='number'||!Number.isFinite(p.x)||p.x<0||p.x>95||!Number.isInteger(p.y)||p.y<0||p.y>12000)return null
 }
 if(b.freeNatural!==undefined&&(b.freeNatural!==true||b.kind!=='text'||!b.freePosition))return null
 if(b.paragraphGap!==undefined&&(b.kind!=='text'||typeof b.paragraphGap!=='number'||!Number.isInteger(b.paragraphGap)||b.paragraphGap<0||b.paragraphGap>720))return null
 if(b.minHeight!==undefined&&(b.kind!=='text'||!Number.isInteger(b.minHeight)||b.minHeight<1||b.minHeight>MAX_PLAN_TEXT_HEIGHT))return null
 if(b.justify!==undefined&&(b.kind!=='text'||b.justify!==true))return null
 if(b.textRole!==undefined&&(b.kind!=='text'||typeof b.textRole!=='string'||!Object.prototype.hasOwnProperty.call(PLAN_TEXT_ROLES,b.textRole)))return null
 if(b.list!==undefined&&(b.kind!=='text'||!['bullet','number'].includes(b.list)))return null
 if(b.textLineHeight!==undefined&&(b.kind!=='text'||typeof b.textLineHeight!=='number'||!Number.isFinite(b.textLineHeight)||b.textLineHeight<1.1||b.textLineHeight>3))return null
 if(b.textRuns!==undefined){
  if(b.kind!=='text'||!Array.isArray(b.textRuns)||b.textRuns.length>4096)return null
  let total=0
  for(const run of b.textRuns){
   if(!Array.isArray(run)||run.length!==5||!run.every(Number.isInteger)||run[0]<=0||run[1]<0||run[1]>15||run[2]<1||run[2]>7||run[3]<0||run[3]>1||run[4]<-1||run[4]>=PLAN_TEXT_COLORS.length)return null
   total+=run[0]
  }
  if(total!==b.value.length)return null
 }
 if(b.runs!==undefined){
  if(b.kind!=='text'||!Array.isArray(b.runs)||b.runs.length>4096)return null
  let total=0
  for(const run of b.runs){
   if(!Array.isArray(run)||run.length!==3||!run.every(Number.isInteger)||run[0]<=0||run[1]<0||run[1]>15||run[2]<1||run[2]>7)return null
   total+=run[0]
  }
  if(total!==b.value.length)return null
 }
 if(b.kind==='image'){if(b.value&&!safePlanArt(b.value)&&originalFigureIndex(b.value)===null)return null}
 else if(b.value.length>(b.kind==='text'?100000:400))return null
 if(b.kind==='citation'&&b.value&&!/^\[\[[^|\]\n]{1,100}\|[A-Z0-9]{3}\|\d{1,3}\|\d{1,3}\|\d{1,3}\]\]$/.test(b.value))return null
 }
 return blocks.map(b=>({kind:b.kind,value:b.value,...(b.page!==undefined?{page:b.page}:{}),...(b.pageCount!==undefined?{pageCount:b.pageCount}:{}),...(b.freePosition?{freePosition:{x:b.freePosition.x,y:b.freePosition.y}}:{}),...(b.freeNatural?{freeNatural:true}:{}),...(b.layerLabel?{layerLabel:b.layerLabel.trim()}:{}),...(b.layerColor?{layerColor:b.layerColor}:{}),...(b.layerGroup?{layerGroup:b.layerGroup}:{}),...(b.paper?{paper:b.paper}:{}),...(b.paperColors?{paperColors:b.paperColors}:{}),...(b.projectPaper?{projectPaper:validatePlanProjectPaper(b.projectPaper)}:{}),...(b.layerLocked?{layerLocked:true}:{}),...(b.layerHidden?{layerHidden:true}:{}),...(b.lineSpacing?{lineSpacing:b.lineSpacing}:{}),...(b.font?{font:b.font}:{}),...(b.pastoralFont?{pastoralFont:b.pastoralFont}:{}),...(b.width?{width:b.width,left:b.left}:{}),...(b.runs?{runs:b.runs}:{}),...(b.textRuns?{textRuns:b.textRuns}:{}),...(b.paragraphGap!==undefined?{paragraphGap:b.paragraphGap}:{}),...(b.minHeight!==undefined?{minHeight:b.minHeight}:{}),...(b.justify?{justify:true}:{}),...(b.list?{list:b.list}:{}),...(b.textRole?{textRole:b.textRole}:{}),...(b.textLineHeight?{textLineHeight:b.textLineHeight}:{}),...(b.align?{align:b.align}:{}),...(b.imageSize?{imageSize:b.imageSize}:{}),...(b.caption!==undefined?{caption:b.caption}:{})}))
 }catch{return null}
}
export function encodePlanBlocks(blocks:PlanContentBlock[]){return PLAN_BLOCKS_PREFIX+JSON.stringify(blocks)}
export function planBlocksComplete(value:string){const b=decodePlanBlocks(value);return Boolean(b&&b.some(x=>x.kind==='text'&&!x.layerHidden&&x.value.trim())&&b.every(x=>x.value.trim())&&b.filter(x=>x.kind==='citation').every(x=>{const parts=x.value.slice(2,-2).split('|');return Number(parts[2])>0&&Number(parts[3])>0&&Number(parts[4])>=Number(parts[3])}))}
export function planBlocksNarration(blocks:PlanContentBlock[]){return blocks.filter(b=>b.kind!=='image'&&!b.layerHidden).map(b=>b.value).join('\n')}

export function planImageLayout(block:PlanContentBlock){
 if(block.width)return {maxWidth:block.width+'%',marginLeft:block.left+'%',marginRight:0}
 return {maxWidth:block.imageSize==='small'?'40%':block.imageSize==='medium'?'70%':'100%',marginLeft:block.align==='left'?'0':'auto',marginRight:block.align==='right'?'0':'auto'}}


// Coordinates share the unpadded plane's origin; legacy in-flow layout remains unchanged.
export function planFreeObjectStyle(block:PlanContentBlock){
 const position=block.freePosition
 if(!position)return undefined
 const max=100-position.x
 const desired=block.width??(block.kind==='image'?(block.imageSize==='small'?40:block.imageSize==='medium'?70:100):100)
 return {position:'absolute' as const,left:position.x+'%',top:position.y,width:block.freeNatural?'max-content':Math.min(max,desired)+'%',maxWidth:max+'%',minWidth:block.freeNatural?`min(2rem, ${max}%)`:undefined}
}
