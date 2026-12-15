export type VideoMinisterial = { thumbnail?:string; id: string; titulo: string; publicadoEn: string }
export type AperturasVideos = Record<string, string>
export const claveAperturasVideos = (usuarioId: string) => `vida-videos-abiertos-v1:${usuarioId}`
export function leerAperturasVideos(texto: string | null): AperturasVideos {
  try {
    const datos: unknown = JSON.parse(texto || '{}')
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return {}
    return Object.fromEntries(Object.entries(datos).filter(([id, fecha]) => /^[a-f0-9-]{36}$/i.test(id) && typeof fecha === 'string' && Number.isFinite(Date.parse(fecha))).slice(-5000))
  } catch { return {} }
}
export function videosPorAbrir(videos: VideoMinisterial[], aperturas: AperturasVideos) {
  return videos.filter((video) => aperturas[video.id] !== video.publicadoEn)
}

export type InteraccionAutor={id:string;videoId:string;titulo:string;creado:string;tipo:'like'|'comment'}
export const claveInteraccionesVistas=(usuarioId:string)=>'vida-interacciones-vistas-v1:'+usuarioId
export function interaccionesPorVer(items:InteraccionAutor[],vistas:AperturasVideos){
 return items.filter(item=>Number.isFinite(Date.parse(item.creado))&&Date.parse(item.creado)> (Date.parse(vistas[item.videoId]??'')||0))
}
