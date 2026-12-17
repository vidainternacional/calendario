'use client'

import { isMarkerStorageNote } from '@/lib/biblia/highlights'
import {readWorkspace,writeWorkspace} from '@/lib/biblia/workspace-session'

import Link from 'next/link'
import NotebookBackLink from '@/components/biblia/NotebookBackLink'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, BookOpenText, ChevronDown, Download, FileText, Mic2, NotebookPen, Plus, Redo2, Search, SlidersHorizontal, Trash2, Undo2 } from 'lucide-react'
import { listarPaquetesPastoralesParaNotas } from '@/app/actions/pastoral-paquetes'
import {
  crearNotaBiblicaLocal,
  guardarNotasBiblicasLocales,
  leerNotasBiblicasLocales,
  reemplazarNotasBiblicasLocalesDesdeServidor,
  type NotaBiblicaLocal,
  type TipoNotaBiblica,
} from '@/lib/biblia/notes-local'
import { VIDA_BIBLE_NOTES_SYNC_EVENT } from '@/lib/biblia/notes-queue'
import { obtenerNotasBiblicasRemotasMezcladas } from '@/lib/biblia/notes-remote'
import {
  resolverUsuarioActualNotas,
  sincronizarNotasBiblicasPendientes,
} from '@/lib/biblia/notes-sync'
import NotesEditingToolbar, { RichNoteEditor, type RichNoteChangeOptions } from '@/components/biblia/NotesEditingToolbar'

export type ModoLecturaBiblia = 'claro' | 'oscuro' | 'sepia'
type TipoNota = TipoNotaBiblica
type NotaBiblica = NotaBiblicaLocal
type Paquete = { id: string; titulo: string }
type FiltroOrigen = 'todos' | 'biblia' | 'estudio_profundo' | 'cuaderno'
type MenuCuaderno = 'detalles' | 'predicacion' | 'herramientas' | null

type NoteHistoryEntry = {
  noteId: string
  before: NotaBiblica | null
  after: NotaBiblica | null
  indexBefore: number
  indexAfter: number
  selectedBefore: string | null
  selectedAfter: string | null
}

type NoteHistory = {
  past: NoteHistoryEntry[]
  future: NoteHistoryEntry[]
  lastCheckpointAt: number
}

type Props = {
  modo?: ModoLecturaBiblia
  embedded?: boolean
  userId?: string
  returnTo?: string
}

const PREF_KEY = 'vida-biblia-preferencias'
const FONT_SIZE_KEY = 'vida-cuaderno-font-size-v1'

const tipos: Array<{ id: TipoNota; nombre: string; icono: typeof BookOpen }> = [
  { id: 'versiculo', nombre: 'Versículo', icono: BookOpen },
  { id: 'estudio', nombre: 'Estudio', icono: FileText },
  { id: 'predicacion', nombre: 'Predicación', icono: Mic2 },
  { id: 'personal', nombre: 'Personal', icono: NotebookPen },
]

const origenes: Array<{ id: FiltroOrigen; nombre: string }> = [
  { id: 'todos', nombre: 'Todos los orígenes' },
  { id: 'biblia', nombre: 'Biblia' },
  { id: 'estudio_profundo', nombre: 'Estudio Profundo' },
  { id: 'cuaderno', nombre: 'Cuaderno' },
]

function esModoLectura(value: string | undefined): value is ModoLecturaBiblia {
  return value === 'claro' || value === 'oscuro' || value === 'sepia'
}

function cargarTema(): ModoLecturaBiblia {
  const temaActivo = document.documentElement.dataset.bibliaTema
  if (esModoLectura(temaActivo)) return temaActivo

  try {
    const raw = localStorage.getItem(PREF_KEY)
    const modo = raw ? JSON.parse(raw)?.modo as string | undefined : undefined
    return esModoLectura(modo) ? modo : 'claro'
  } catch {
    return 'claro'
  }
}

function clonarNota(nota: NotaBiblica): NotaBiblica {
  return { ...nota, contexto: { ...nota.contexto } }
}

function clonarEntrada(entry: NoteHistoryEntry): NoteHistoryEntry {
  return {
    ...entry,
    before: entry.before ? clonarNota(entry.before) : null,
    after: entry.after ? clonarNota(entry.after) : null,
  }
}

function sinMarcaActualizacion(nota: NotaBiblica) {
  const { actualizadaEn: _actualizadaEn, ...resto } = nota
  return resto
}

function notasEquivalentes(a: NotaBiblica | null, b: NotaBiblica | null) {
  if (!a || !b) return a === b
  return JSON.stringify(sinMarcaActualizacion(a)) === JSON.stringify(sinMarcaActualizacion(b))
}

function tipoRegresoPredicacion(nota: NotaBiblica): Exclude<TipoNota, 'predicacion'> {
  const guardado = nota.contexto.tipoAntesPredicacion
  return guardado === 'versiculo' || guardado === 'estudio' || guardado === 'personal'
    ? guardado
    : 'personal'
}

function origenOrganizacion(nota: NotaBiblica): Exclude<FiltroOrigen, 'todos'> {
  if (nota.origen === 'estudio_profundo') return 'estudio_profundo'
  const superficie = typeof nota.contexto.superficieOrigen === 'string'
    ? nota.contexto.superficieOrigen
    : ''
  if (superficie === 'biblia') return 'biblia'
  if (nota.origen === 'biblia_notas' && nota.tipo === 'versiculo' && nota.referencia.trim()) return 'biblia'
  return 'cuaderno'
}

export default function BibleNotesWorkspace({ modo: modoExterno, embedded = false, userId, returnTo }: Props) {
  const [notas, setNotas] = useState<NotaBiblica[]>([])
  const [seleccionadaId, setSeleccionadaId] = useState<string | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<TipoNota | 'todas'>('todas')
  const [filtroOrigen, setFiltroOrigen] = useState<FiltroOrigen>('todos')
  const [modoInterno, setModoInterno] = useState<ModoLecturaBiblia | null>(modoExterno ?? null)
  const [paquetes, setPaquetes] = useState<Paquete[]>([])
  const [notasCargadas, setNotasCargadas] = useState(false)
  const [usuarioId, setUsuarioId] = useState<string | null>(userId ?? null)
  const [editorFontSize, setEditorFontSize] = useState(18)
  const [editorReadOnly, setEditorReadOnly] = useState(false)
  const [menuAbierto, setMenuAbierto] = useState<MenuCuaderno>(null)
  const [, setHistoryVersion] = useState(0)
  const editorRef = useRef<HTMLDivElement>(null)
  const notasRef = useRef<NotaBiblica[]>([])
  const noteHistoryRef = useRef<NoteHistory>({ past: [], future: [], lastCheckpointAt: 0 })
  const modo = modoExterno ?? modoInterno
  const notasVisibles=notas.filter(nota=>!isMarkerStorageNote(nota))
  const seleccionada = notasVisibles.find((nota) => nota.id === seleccionadaId) ?? null

  const establecerNotas = (siguientes: NotaBiblica[]) => {
    notasRef.current = siguientes
    setNotas(siguientes)
  }

  useLayoutEffect(() => {
    if (modoExterno) return
    const temaInicial = cargarTema()
    document.documentElement.dataset.bibliaTema = temaInicial
    document.body.dataset.bibliaTema = temaInicial
    setModoInterno(temaInicial)
  }, [modoExterno])

  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem(FONT_SIZE_KEY))
      if (Number.isFinite(stored) && stored >= 16 && stored <= 22) setEditorFontSize(stored)
    } catch {}
  }, [])

  useEffect(() => {
    try { localStorage.setItem(FONT_SIZE_KEY, String(editorFontSize)) } catch {}
  }, [editorFontSize])

  useEffect(() => {
    if (userId) {
      setUsuarioId(userId)
      return
    }

    let activo = true
    resolverUsuarioActualNotas().then((id) => {
      if (activo) setUsuarioId(id)
    }).catch(() => {})
    return () => { activo = false }
  }, [userId])

  useLayoutEffect(() => {
    if (!usuarioId) return
    setNotasCargadas(false)
    const guardadas = leerNotasBiblicasLocales(usuarioId)
    const visibles=guardadas.filter(nota=>!isMarkerStorageNote(nota))
    const view=embedded?readWorkspace<{id:string|null;search:string;filter:TipoNota|'todas';origin:FiltroOrigen;readOnly:boolean}>(usuarioId,'notes'):null
    if(view){setBusqueda(view.search??'');setFiltro(view.filter??'todas');setFiltroOrigen(view.origin??'todos');setEditorReadOnly(Boolean(view.readOnly))}
    const solicitada = embedded ? view?.id??null : new URLSearchParams(window.location.search).get('nota')
    const inicialId = solicitada && visibles.some((nota) => nota.id === solicitada) ? solicitada : visibles[0]?.id ?? null
    establecerNotas(guardadas)
    setSeleccionadaId(inicialId)
    noteHistoryRef.current = { past: [], future: [], lastCheckpointAt: 0 }
    setHistoryVersion((version) => version + 1)
    setNotasCargadas(true)
  }, [embedded, usuarioId])

  useEffect(()=>{if(embedded&&notasCargadas&&usuarioId)writeWorkspace(usuarioId,'notes',{id:seleccionadaId,search:busqueda,filter:filtro,origin:filtroOrigen,readOnly:editorReadOnly})},[embedded,notasCargadas,usuarioId,seleccionadaId,busqueda,filtro,filtroOrigen,editorReadOnly])

  useEffect(() => {
    listarPaquetesPastoralesParaNotas().then((resultado) => {
      if (resultado.success) setPaquetes(resultado.paquetes)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!notasCargadas || !usuarioId) return
    guardarNotasBiblicasLocales(notas, usuarioId)
  }, [notas, notasCargadas, usuarioId])

  useEffect(() => {
    if (!notasCargadas || !usuarioId) return

    let activo = true
    let reconciliando = false

    const reconciliar = async () => {
      if (reconciliando) return
      reconciliando = true
      try {
        await sincronizarNotasBiblicasPendientes()
        if (!activo) return

        const locales = leerNotasBiblicasLocales(usuarioId)
        const resultado = await obtenerNotasBiblicasRemotasMezcladas(usuarioId, locales)
        if (!activo || !resultado.actualizadas) return

        reemplazarNotasBiblicasLocalesDesdeServidor(resultado.notas, usuarioId)
        establecerNotas(resultado.notas)
        setSeleccionadaId((actual) => actual && resultado.notas.some((nota) => nota.id === actual&&!isMarkerStorageNote(nota))
          ? actual
          : resultado.notas.find(nota=>!isMarkerStorageNote(nota))?.id ?? null)
      } finally {
        reconciliando = false
      }
    }

    const recuperar = () => { void reconciliar() }
    const alVolverVisible = () => {
      if (document.visibilityState === 'visible') void reconciliar()
    }

    void reconciliar()
    window.addEventListener(VIDA_BIBLE_NOTES_SYNC_EVENT, recuperar)
    window.addEventListener('online', recuperar)
    window.addEventListener('focus', recuperar)
    document.addEventListener('visibilitychange', alVolverVisible)

    return () => {
      activo = false
      window.removeEventListener(VIDA_BIBLE_NOTES_SYNC_EVENT, recuperar)
      window.removeEventListener('online', recuperar)
      window.removeEventListener('focus', recuperar)
      document.removeEventListener('visibilitychange', alVolverVisible)
    }
  }, [notasCargadas, usuarioId])

  const tema = modo ? {
    claro: {
      page: 'bg-[#f7f7f4] text-slate-900',
      soft: 'bg-slate-100/75 text-slate-700',
      field: 'border-white/80 bg-white/55 text-slate-900 backdrop-blur-xl',
      muted: 'text-slate-500',
      selected: 'bg-violet-100/85 ring-violet-300/80 backdrop-blur-xl',
      detailsText: 'text-sky-700',
      preachingText: 'text-amber-800',
      editingText: 'text-violet-800',
      glass: 'border border-white/75 bg-white/38 shadow-[0_10px_35px_rgba(15,23,42,0.055)] backdrop-blur-2xl',
      glassStrong: 'border border-white/80 bg-white/60 shadow-[0_4px_18px_rgba(15,23,42,0.055)] backdrop-blur-2xl',
    },
    sepia: {
      page: 'bg-[#efe5d0] text-[#34291f]',
      soft: 'bg-[#ead9b5]/70 text-[#493c2d]',
      field: 'border-[#fff5df]/75 bg-[#fff8e8]/55 text-[#382d21] backdrop-blur-xl',
      muted: 'text-[#7d6b54]',
      selected: 'bg-[#e4cea3]/85 ring-[#c6a76b]/80 backdrop-blur-xl',
      detailsText: 'text-sky-900',
      preachingText: 'text-amber-950',
      editingText: 'text-violet-900',
      glass: 'border border-[#fff4dc]/70 bg-[#fff8e8]/40 shadow-[0_10px_35px_rgba(88,66,37,0.07)] backdrop-blur-2xl',
      glassStrong: 'border border-[#fff4dc]/75 bg-[#fff8e8]/62 shadow-[0_4px_18px_rgba(88,66,37,0.06)] backdrop-blur-2xl',
    },
    oscuro: {
      page: 'bg-slate-950 text-white',
      soft: 'bg-slate-800/70 text-slate-200',
      field: 'border-white/10 bg-slate-900/48 text-white backdrop-blur-xl',
      muted: 'text-slate-400',
      selected: 'bg-violet-950/80 ring-violet-700/80 backdrop-blur-xl',
      detailsText: 'text-sky-200',
      preachingText: 'text-amber-200',
      editingText: 'text-violet-200',
      glass: 'border border-white/10 bg-slate-900/38 shadow-[0_10px_35px_rgba(0,0,0,0.22)] backdrop-blur-2xl',
      glassStrong: 'border border-white/10 bg-slate-800/58 shadow-[0_4px_18px_rgba(0,0,0,0.18)] backdrop-blur-2xl',
    },
  }[modo] : null

  const notasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return notas
      .filter(nota=>!isMarkerStorageNote(nota))
      .filter((nota) => filtro === 'todas' || nota.tipo === filtro)
      .filter((nota) => filtroOrigen === 'todos' || origenOrganizacion(nota) === filtroOrigen)
      .filter((nota) => !termino || `${nota.titulo} ${nota.contenido} ${nota.referencia} ${nota.paquete} ${nota.origen} ${origenOrganizacion(nota)} ${nota.numeroPredicacion ?? ''} ${nota.fechaPredicacion} ${nota.serie} ${nota.lugar} ${nota.predicador} ${nota.estadoPredicacion}`.toLowerCase().includes(termino))
      .sort((a, b) => b.actualizadaEn.localeCompare(a.actualizadaEn))
  }, [notas, busqueda, filtro, filtroOrigen])

  const registrarAccion = (entry: NoteHistoryEntry, options?: RichNoteChangeOptions) => {
    const history = noteHistoryRef.current
    const now = Date.now()
    const last = history.past[history.past.length - 1]
    const continuous = options?.checkpoint === false
    const canCoalesce = continuous
      && last
      && last.noteId === entry.noteId
      && last.after !== null
      && entry.before !== null
      && now - history.lastCheckpointAt < 1200

    if (canCoalesce) {
      last.after = entry.after ? clonarNota(entry.after) : null
      last.indexAfter = entry.indexAfter
      last.selectedAfter = entry.selectedAfter
    } else {
      history.past.push(clonarEntrada(entry))
      if (history.past.length > 80) history.past.shift()
    }

    history.future = []
    history.lastCheckpointAt = now
    setHistoryVersion((version) => version + 1)
  }

  const nuevaNota = () => {
    const actuales = notasRef.current
    const nota = crearNotaBiblicaLocal()
    const siguientes = [nota, ...actuales]
    registrarAccion({
      noteId: nota.id,
      before: null,
      after: nota,
      indexBefore: -1,
      indexAfter: 0,
      selectedBefore: seleccionadaId,
      selectedAfter: nota.id,
    }, { checkpoint: true })
    establecerNotas(siguientes)
    setSeleccionadaId(nota.id)
    setEditorReadOnly(false)
    setMenuAbierto(null)
  }

  const actualizar = (cambios: Partial<NotaBiblica>, options?: RichNoteChangeOptions) => {
    if (!seleccionadaId) return
    const actuales = notasRef.current
    const index = actuales.findIndex((nota) => nota.id === seleccionadaId)
    if (index < 0) return
    const actual = actuales[index]
    const siguiente: NotaBiblica = {
      ...actual,
      ...cambios,
      contexto: cambios.contexto ? { ...cambios.contexto } : actual.contexto,
      actualizadaEn: new Date().toISOString(),
    }
    if (notasEquivalentes(actual, siguiente)) return

    registrarAccion({
      noteId: actual.id,
      before: actual,
      after: siguiente,
      indexBefore: index,
      indexAfter: index,
      selectedBefore: seleccionadaId,
      selectedAfter: seleccionadaId,
    }, options ?? { checkpoint: true })

    const siguientes = actuales.map((nota, currentIndex) => currentIndex === index ? siguiente : nota)
    establecerNotas(siguientes)
  }

  const actualizarContenido = (contenido: string, options?: RichNoteChangeOptions) => {
    actualizar({ contenido }, options)
  }

  const aplicarEntradaHistorial = (entry: NoteHistoryEntry, direction: 'undo' | 'redo') => {
    const target = direction === 'undo' ? entry.before : entry.after
    const targetIndex = direction === 'undo' ? entry.indexBefore : entry.indexAfter
    const targetSelection = direction === 'undo' ? entry.selectedBefore : entry.selectedAfter
    const actuales = notasRef.current
    const sinNota = actuales.filter((nota) => nota.id !== entry.noteId)
    const siguientes = [...sinNota]

    if (target) {
      const restaurada = { ...clonarNota(target), actualizadaEn: new Date().toISOString() }
      const insertAt = Math.max(0, Math.min(targetIndex < 0 ? siguientes.length : targetIndex, siguientes.length))
      siguientes.splice(insertAt, 0, restaurada)
    }

    establecerNotas(siguientes)
    const seleccionValida = targetSelection && siguientes.some((nota) => nota.id === targetSelection)
      ? targetSelection
      : siguientes[0]?.id ?? null
    setSeleccionadaId(seleccionValida)
    setEditorReadOnly(false)
    setMenuAbierto(null)
  }

  const deshacerNota = () => {
    const history = noteHistoryRef.current
    const entry = history.past.pop()
    if (!entry) return
    history.future.push(clonarEntrada(entry))
    history.lastCheckpointAt = Date.now()
    aplicarEntradaHistorial(entry, 'undo')
    setHistoryVersion((version) => version + 1)
  }

  const rehacerNota = () => {
    const history = noteHistoryRef.current
    const entry = history.future.pop()
    if (!entry) return
    history.past.push(clonarEntrada(entry))
    history.lastCheckpointAt = Date.now()
    aplicarEntradaHistorial(entry, 'redo')
    setHistoryVersion((version) => version + 1)
  }

  const activarPredicacion = (cambios: Partial<NotaBiblica> = {}, options?: RichNoteChangeOptions) => {
    if (!seleccionada) return
    const contexto = seleccionada.tipo !== 'predicacion'
      ? { ...seleccionada.contexto, tipoAntesPredicacion: seleccionada.tipo }
      : seleccionada.contexto
    actualizar({ tipo: 'predicacion', contexto, ...cambios }, options ?? { checkpoint: true })
  }

  const actualizarPredicacion = (cambios: Partial<NotaBiblica>, options?: RichNoteChangeOptions) => {
    activarPredicacion(cambios, options)
  }

  const dejarPredicacion = () => {
    if (!seleccionada || seleccionada.tipo !== 'predicacion') return
    const tipo = tipoRegresoPredicacion(seleccionada)
    const contexto = { ...seleccionada.contexto }
    delete contexto.tipoAntesPredicacion
    actualizar({
      tipo,
      contexto,
      numeroPredicacion: null,
      fechaPredicacion: '',
      serie: '',
      lugar: '',
      predicador: '',
      estadoPredicacion: '',
    }, { checkpoint: true })
  }

  const cambiarTipo = (tipo: TipoNota) => {
    if (tipo === 'predicacion') {
      activarPredicacion({}, { checkpoint: true })
      return
    }

    if (menuAbierto === 'predicacion') setMenuAbierto(null)
    const contexto = { ...(seleccionada?.contexto ?? {}) }
    delete contexto.tipoAntesPredicacion
    actualizar({
      tipo,
      contexto,
      numeroPredicacion: null,
      fechaPredicacion: '',
      serie: '',
      lugar: '',
      predicador: '',
      estadoPredicacion: '',
    }, { checkpoint: true })
  }

  const eliminar = () => {
    if (!seleccionadaId) return
    const actuales = notasRef.current
    const index = actuales.findIndex((nota) => nota.id === seleccionadaId)
    if (index < 0) return
    const eliminada = actuales[index]
    const restantes = actuales.filter((nota) => nota.id !== seleccionadaId)
    const visiblesRestantes=restantes.filter(nota=>!isMarkerStorageNote(nota))
    const siguienteSeleccion = visiblesRestantes[Math.min(index, visiblesRestantes.length - 1)]?.id ?? visiblesRestantes[0]?.id ?? null

    registrarAccion({
      noteId: eliminada.id,
      before: eliminada,
      after: null,
      indexBefore: index,
      indexAfter: -1,
      selectedBefore: seleccionadaId,
      selectedAfter: siguienteSeleccion,
    }, { checkpoint: true })

    establecerNotas(restantes)
    setSeleccionadaId(siguienteSeleccion)
    setEditorReadOnly(false)
    setMenuAbierto(null)
  }

  const exportarPredicacion = () => {
    if (!seleccionada || seleccionada.tipo !== 'predicacion') return
    window.print()
  }

  const alternarMenu = (menu: Exclude<MenuCuaderno, null>) => {
    setMenuAbierto((actual) => actual === menu ? null : menu)
  }

  const history = noteHistoryRef.current
  const puedeDeshacer = Boolean(history.past.length)
  const puedeRehacer = Boolean(history.future.length)

  if (!modo || !tema || !notasCargadas) {
    return <div className="min-h-[55vh] bg-[var(--background)] text-[var(--foreground)]" aria-hidden="true" />
  }

  const contenido = (
    <div className={embedded ? 'p-3 sm:p-5' : 'mx-auto max-w-4xl'}>
      <header className="mb-4 flex items-center gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {!embedded && <NotebookBackLink returnTo={returnTo} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${tema.glassStrong}`} />}
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-violet-600 text-white shadow-sm"><NotebookPen className="h-5 w-5" aria-hidden="true" /></span>
          <div className="min-w-0">
            <h1 className="truncate text-[23px] font-extrabold tracking-[-0.025em]">Cuaderno</h1>
            <p className={`mt-0.5 truncate text-xs ${tema.muted}`}>Tu espacio personal · {notasVisibles.length} {notasVisibles.length === 1 ? 'nota' : 'notas'}</p>
          </div>
        </div>
      </header>

      <label className={`flex min-h-12 items-center gap-2 rounded-[20px] px-4 ${tema.glass}`}>
        <Search className="h-5 w-5 opacity-55" />
        <input value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar en todo el cuaderno" className="w-full bg-transparent text-base outline-none placeholder:opacity-60" />
      </label>

      <details className={`group mt-2 overflow-hidden rounded-[20px] ${tema.glass}`}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 text-xs font-bold">
          <span className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" />Filtrar notas</span>
          <ChevronDown className={`h-4 w-4 transition-transform group-open:rotate-180 ${tema.muted}`} />
        </summary>
        <div className="px-3 pb-3">
          <p className={`mb-1 px-1 text-[10px] font-extrabold uppercase tracking-[0.12em] ${tema.muted}`}>Tipo</p>
          <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{(['todas', ...tipos.map((tipo) => tipo.id)] as const).map((id) => <button key={id} type="button" onClick={() => setFiltro(id)} className={`min-h-9 shrink-0 rounded-full px-3 text-xs font-bold ${filtro === id ? 'bg-violet-600 text-white' : tema.glassStrong}`}>{id === 'todas' ? 'Todas' : tipos.find((tipo) => tipo.id === id)?.nombre}</button>)}</div>
          <p className={`mb-1 mt-1 px-1 text-[10px] font-extrabold uppercase tracking-[0.12em] ${tema.muted}`}>Origen</p>
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{origenes.map((origen) => <button key={origen.id} type="button" onClick={() => setFiltroOrigen(origen.id)} className={`min-h-9 shrink-0 rounded-full px-3 text-[11px] font-bold ${filtroOrigen === origen.id ? 'bg-violet-600 text-white' : tema.glassStrong}`}>{origen.nombre}</button>)}</div>
        </div>
      </details>

      <nav aria-label="Notas del cuaderno" className="vida-cuaderno-notas-rail mt-3 min-h-[84px]" data-cuaderno-tema={modo}>
        <span className="vida-cuaderno-notas-cover" aria-hidden="true" />
        <button type="button" onClick={nuevaNota} aria-label="Nueva nota" className="vida-cuaderno-nueva-nota flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-full bg-violet-600 text-white shadow-sm transition active:scale-[0.97]"><Plus className="h-5 w-5" /><span className="text-[10px] font-bold">Nueva</span></button>
        <div className="vida-cuaderno-notas-scroll flex min-h-[84px] gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {notasFiltradas.map((nota) => <button key={nota.id} type="button" onClick={() => { setSeleccionadaId(nota.id); setEditorReadOnly(false); setMenuAbierto(null) }} aria-label={`Abrir ${nota.titulo || 'nota sin título'}`} className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border bg-transparent px-2 text-center transition active:scale-[0.97] ${seleccionadaId === nota.id ? 'border-violet-400 bg-violet-500/10 shadow-[0_0_0_1px_rgba(139,92,246,0.08)]' : 'border-current/20'}`}><span className="line-clamp-3 w-full text-[10px] font-bold leading-[13px]">{nota.titulo || 'Sin título'}</span></button>)}
        </div>
      </nav>

      {seleccionada ? <section className="mt-3 min-h-[calc(100vh-300px)]">
        <div className="mx-auto flex max-w-3xl flex-col">
          <div className="flex items-start justify-between gap-3 px-1">
            <input value={seleccionada.titulo} onChange={(event) => actualizar({ titulo: event.target.value }, { checkpoint: false })} className="min-w-0 flex-1 bg-transparent text-[28px] font-bold tracking-tight outline-none sm:text-3xl" placeholder="Título de la nota" />
            <button type="button" onClick={eliminar} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-500/10 text-rose-500" aria-label="Eliminar nota"><Trash2 className="h-4 w-4" /></button>
          </div>

          <div className={`mt-1 min-h-6 px-1 text-xs ${tema.muted}`}>
            {origenOrganizacion(seleccionada) === 'estudio_profundo'
              ? `Estudio Profundo${seleccionada.referencia ? ` · ${seleccionada.referencia}` : ''}`
              : origenOrganizacion(seleccionada) === 'biblia'
                ? `Biblia${seleccionada.referencia ? ` · ${seleccionada.referencia}` : ''}`
                : seleccionada.referencia || tipos.find((tipo) => tipo.id === seleccionada.tipo)?.nombre || 'Nota personal'}
          </div>

          <div className="mt-1 flex items-center justify-end gap-1.5 px-0.5" aria-label="Historial global del cuaderno">
            <button type="button" onClick={deshacerNota} disabled={!puedeDeshacer} className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[10px] font-bold transition active:scale-[0.97] disabled:cursor-default disabled:opacity-35 ${tema.glassStrong}`} aria-label="Deshacer última acción"><Undo2 className="h-4 w-4" aria-hidden="true" />Deshacer</button>
            <button type="button" onClick={rehacerNota} disabled={!puedeRehacer} className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[10px] font-bold transition active:scale-[0.97] disabled:cursor-default disabled:opacity-35 ${tema.glassStrong}`} aria-label="Rehacer última acción"><Redo2 className="h-4 w-4" aria-hidden="true" />Rehacer</button>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2 px-0.5" aria-label="Opciones de la nota">
            <button type="button" onClick={() => alternarMenu('detalles')} aria-expanded={menuAbierto === 'detalles'} aria-controls="cuaderno-panel-detalles" className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-bold transition active:scale-[0.98] ${tema.detailsText} ${menuAbierto === 'detalles' ? 'bg-sky-500/20 ring-1 ring-sky-400/35' : 'bg-sky-500/10 ring-1 ring-sky-400/15 backdrop-blur-xl'}`}><SlidersHorizontal className="h-4 w-4 shrink-0" /><span className="truncate">Detalles</span><ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${menuAbierto === 'detalles' ? 'rotate-180' : ''}`} /></button>

            <button type="button" onClick={() => alternarMenu('predicacion')} aria-expanded={menuAbierto === 'predicacion'} aria-controls="cuaderno-panel-predicacion" aria-label="Datos de predicación" className={`inline-flex min-h-12 min-w-0 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-bold transition active:scale-[0.98] ${tema.preachingText} ${menuAbierto === 'predicacion' ? 'bg-amber-500/20 ring-1 ring-amber-400/35' : 'bg-amber-500/10 ring-1 ring-amber-400/15 backdrop-blur-xl'}`}><BookOpenText className="h-4 w-4 shrink-0" /><span className="min-w-0 text-center leading-[11px]">Datos de<br />predicación</span><ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${menuAbierto === 'predicacion' ? 'rotate-180' : ''}`} /></button>

            <button type="button" onClick={() => alternarMenu('herramientas')} aria-expanded={menuAbierto === 'herramientas'} aria-controls="cuaderno-panel-herramientas" className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-bold transition active:scale-[0.98] ${tema.editingText} ${menuAbierto === 'herramientas' ? 'bg-violet-500/20 ring-1 ring-violet-400/35' : 'bg-violet-500/10 ring-1 ring-violet-400/15 backdrop-blur-xl'}`}><NotebookPen className="h-4 w-4 shrink-0" /><span className="truncate">Edición</span><ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${menuAbierto === 'herramientas' ? 'rotate-180' : ''}`} /></button>
          </div>

          {menuAbierto === 'detalles' && <section id="cuaderno-panel-detalles" className={`mt-2 rounded-[22px] p-3 ${tema.glass}`} aria-label="Detalles de la nota">
            <p className={`mb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] ${tema.muted}`}>Organización</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="min-w-0"><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>Tipo</span><select value={seleccionada.tipo} onChange={(event) => cambiarTipo(event.target.value as TipoNota)} className={`min-h-10 w-full rounded-xl border px-2.5 text-sm ${tema.field}`}>{tipos.map((tipo) => <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>)}</select></label>
              <label className="min-w-0"><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>Paquete pastoral</span><select value={seleccionada.paqueteId} onChange={(event) => { const paquete = paquetes.find((item) => item.id === event.target.value); actualizar({ paqueteId: event.target.value, paquete: paquete?.titulo ?? '' }, { checkpoint: true }) }} className={`min-h-10 w-full rounded-xl border px-2.5 text-sm ${tema.field}`}><option value="">Sin paquete</option>{paquetes.map((paquete) => <option key={paquete.id} value={paquete.id}>{paquete.titulo}</option>)}</select></label>
            </div>
            <div className="my-3 h-px bg-current/10" />
            <p className={`mb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] ${tema.muted}`}>Contexto bíblico</p>
            <label><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>Referencia bíblica</span><input value={seleccionada.referencia} onChange={(event) => actualizar({ referencia: event.target.value }, { checkpoint: false })} placeholder="Ej. Juan 3:16" className={`min-h-10 w-full rounded-xl border px-3 text-sm ${tema.field}`} /></label>
          </section>}

          {menuAbierto === 'predicacion' && <section id="cuaderno-panel-predicacion" className={`mt-2 rounded-[22px] p-3 ${tema.glass}`} aria-label="Datos de predicación">
            <div className="mb-2 flex items-center justify-between gap-3 px-0.5">
              <p className={`text-[10px] font-extrabold uppercase tracking-[0.12em] ${tema.muted}`}>Identidad</p>
              {seleccionada.tipo === 'predicacion'
                ? <div className="flex items-center gap-1.5">
                    <button type="button" onClick={dejarPredicacion} className={`flex min-h-8 items-center gap-1 rounded-full px-2.5 text-[10px] font-bold ${tema.glassStrong}`} aria-label={`Dejar de usar como predicación y volver a ${tipos.find((tipo) => tipo.id === tipoRegresoPredicacion(seleccionada))?.nombre ?? 'Personal'}`}><ArrowLeft className="h-3.5 w-3.5" /><span>Volver</span></button>
                    <button type="button" onClick={exportarPredicacion} className={`flex min-h-8 items-center gap-1.5 rounded-full px-2.5 text-[10px] font-bold ${tema.glassStrong}`} aria-label="Exportar predicación PDF"><Download className="h-3.5 w-3.5" /><span>Exportar</span></button>
                  </div>
                : <button type="button" onClick={() => activarPredicacion({}, { checkpoint: true })} className={`min-h-8 rounded-full bg-amber-500/15 px-3 text-[10px] font-bold ring-1 ring-amber-400/25 ${tema.preachingText}`}>Usar como predicación</button>}
            </div>

            <div className="grid grid-cols-[78px_minmax(0,1fr)] gap-2">
              <label className="min-w-0"><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>N.º de prédica</span><input readOnly tabIndex={-1} value={seleccionada.numeroPredicacion ? `#${seleccionada.numeroPredicacion}` : '—'} className={`min-h-10 w-full rounded-xl border px-2.5 text-sm font-bold ${tema.field}`} /></label>
              <label className="min-w-0"><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>Fecha</span><input type="date" value={seleccionada.fechaPredicacion} onChange={(event) => actualizarPredicacion({ fechaPredicacion: event.target.value }, { checkpoint: true })} className={`min-h-10 w-full min-w-0 rounded-xl border px-2.5 text-sm ${tema.field}`} /></label>
            </div>

            <label className="mt-2 block"><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>Estado</span><input value={seleccionada.estadoPredicacion} onChange={(event) => actualizarPredicacion({ estadoPredicacion: event.target.value }, { checkpoint: false })} placeholder="Ej. Lista para predicar" maxLength={100} className={`min-h-10 w-full rounded-xl border px-3 text-sm ${tema.field}`} /></label>

            <div className="my-3 h-px bg-current/10" />
            <p className={`mb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] ${tema.muted}`}>Contexto</p>

            <div className="grid grid-cols-2 gap-2">
              <label className="min-w-0"><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>Serie</span><input value={seleccionada.serie} onChange={(event) => actualizarPredicacion({ serie: event.target.value }, { checkpoint: false })} placeholder="Serie" maxLength={300} className={`min-h-10 w-full min-w-0 rounded-xl border px-3 text-sm ${tema.field}`} /></label>
              <label className="min-w-0"><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>Lugar</span><input value={seleccionada.lugar} onChange={(event) => actualizarPredicacion({ lugar: event.target.value }, { checkpoint: false })} placeholder="Lugar" maxLength={300} className={`min-h-10 w-full min-w-0 rounded-xl border px-3 text-sm ${tema.field}`} /></label>
            </div>
            <label className="mt-2 block"><span className={`mb-1 block text-[10px] font-bold ${tema.muted}`}>Predicador</span><input value={seleccionada.predicador} onChange={(event) => actualizarPredicacion({ predicador: event.target.value }, { checkpoint: false })} placeholder="Nombre del predicador" maxLength={300} className={`min-h-10 w-full rounded-xl border px-3 text-sm ${tema.field}`} /></label>
          </section>}

          {menuAbierto === 'herramientas' && <section id="cuaderno-panel-herramientas" className={`mt-2 rounded-[22px] px-3 pb-3 pt-1 ${tema.glass}`} aria-label="Herramientas de edición">
            <NotesEditingToolbar editorRef={editorRef} value={seleccionada.contenido} onChange={actualizarContenido} reference={seleccionada.referencia} fontSize={editorFontSize} onFontSizeChange={setEditorFontSize} buttonClass={tema.glassStrong} mutedClass={tema.muted} readOnly={editorReadOnly} onReadOnlyChange={setEditorReadOnly} />
          </section>}

          <RichNoteEditor editorRef={editorRef} value={seleccionada.contenido} onChange={actualizarContenido} fontSize={editorFontSize} readOnly={editorReadOnly} mutedClass={tema.muted} />
          <p className={`pb-3 pr-1 text-right text-[10px] ${tema.muted}`}>{editorReadOnly ? 'Solo lectura' : 'Guardado automático'}</p>
        </div>
      </section> : <div className="grid min-h-[55vh] place-items-center px-6 text-center"><div><NotebookPen className="mx-auto h-11 w-11 text-violet-500" /><h2 className="mt-3 text-lg font-bold">Tu cuaderno está listo</h2><p className={`mx-auto mt-2 max-w-sm text-sm leading-6 ${tema.muted}`}>Tus notas, estudios y predicaciones estarán aquí en un solo lugar.</p><button type="button" onClick={nuevaNota} className="mt-4 rounded-full bg-violet-600 px-5 py-3 text-sm font-bold text-white">Crear primera nota</button></div></div>}
    </div>
  )

  if (embedded) return <div className={`min-h-[60vh] ${tema.page}`}>{contenido}</div>

  return <main className={`min-h-screen px-4 pb-24 pt-[calc(1rem+env(safe-area-inset-top))] sm:px-6 ${tema.page}`}>{contenido}</main>
}
