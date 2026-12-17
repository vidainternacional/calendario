export const MAX_PLAN_ART_LENGTH=100000
export function safePlanArt(value:unknown):string|null{
 if(typeof value!=='string'||value.length>MAX_PLAN_ART_LENGTH)return null
 const match=/^data:image\/(webp|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
 if(!match||match[2].length%4!==0)return null
 // Encoded signatures: WebP RIFF, JPEG FF D8 FF.
 if(match[1]==='jpeg'&&!match[2].startsWith('/9j/'))return null
 if(match[1]==='webp'&&!match[2].startsWith('UklGR'))return null
 return value
}
const uuid='[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
export function validBookAttachmentPath(value:unknown,planId:string,owner?:string):value is string{
 if(typeof value!=='string'||value.length>300||!/^[a-z0-9-]+$/.test(planId))return false
 const parts=value.split('/')
 return parts.length===4&&new RegExp('^'+uuid+'$').test(parts[0])&&(!owner||parts[0]===owner)&&parts[1]==='planes-libros'&&parts[2]===planId&&new RegExp('^'+uuid+'\\.pdf$').test(parts[3])
}
