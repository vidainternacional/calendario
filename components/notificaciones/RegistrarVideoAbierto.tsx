'use client'

import { useEffect } from 'react'
import { registrarVideoAbierto,registrarInteraccionesVistas } from './useVideosMinisteriales'

export default function RegistrarVideoAbierto({ usuarioId, id, publicadoEn,interaccionesHasta }: { usuarioId: string; id: string; publicadoEn: string;interaccionesHasta?:string }) {
  useEffect(() => { void registrarVideoAbierto(usuarioId, id, publicadoEn) }, [usuarioId, id, publicadoEn])
  useEffect(()=>{if(interaccionesHasta)void registrarInteraccionesVistas(usuarioId,id,interaccionesHasta)},[usuarioId,id,interaccionesHasta])
  return null
}
