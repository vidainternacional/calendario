'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Settings,
  Loader2,
  Minus,
  Moon,
  NotebookPen,
  Plus,
  Share2,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Type,
  Volume2,
} from 'lucide-react'
import { toggleFavorito, favoritosDelCapitulo } from '@/app/actions/biblia'
import { agregarVersiculoAlProyecto } from '@/app/actions/pastoral-proyecto-versiculos'
import BibleVerseCompare from '@/components/biblia/BibleVerseCompare'
import { readWorkingSelection,saveWorkingSelection,replaceChapterSelection,selectionKey,type WorkingVerse } from '@/lib/biblia/working-selection'
import BibleReaderTools,{type BibleInteraction,type BibleNoteQuote} from '@/components/biblia/BibleReaderTools'
import { DEFAULT_MARKER,markerPreferences,markerAppearance,markerHex,type MarkerPreferences,type BibleHighlight } from '@/lib/biblia/highlights'
import BibleMarkerRestyle from '@/components/biblia/BibleMarkerRestyle'
import { hapticFeedback } from '@/lib/ui/interaction-feedback'
import BibleAudioSettings from '@/components/biblia/BibleAudioSettings'
import { configureBibleUtterance,audioVerses,AUDIO_CHANGED } from '@/lib/biblia/audio-preferences'
import { crearNotaBiblicaLocal,guardarNotasBiblicasLocales,leerNotasBiblicasLocales } from '@/lib/biblia/notes-local'
import { notebookHref,rememberNotebookVisit } from '@/lib/biblia/notebook-return'
import type { WordStudyResult } from '@/lib/biblia/word-study-candidates'
import BibleStudyWordsText from '@/components/biblia/BibleStudyWordsText'
import BibleVerseWords, { BibleWordCardPreview, WORD_CARD_SIZES, type WordCardSize } from '@/components/biblia/BibleVerseWords'
import { DEFAULT_SELECTION, selectionAppearance, selectionClasses, selectionPreferences, toggleVerseSelection, verseNumbersLabel } from '@/lib/biblia/reading-selection'
import type { UsoDePalabra } from '@/app/actions/biblia-palabras'
import BibleEmbeddedStudy from '@/components/biblia/BibleEmbeddedStudy'
import {localStudyChoices,type StudyTarget} from '@/lib/biblia/embedded-study-scope'
import {readWorkspace,writeWorkspace,readReaderPosition,validTab,visibleReadingVerse,type WorkspaceUi} from '@/lib/biblia/workspace-session'
import BibleNotesWorkspace from '@/components/biblia/BibleNotesWorkspace'
import { getBookAuthorship } from '@/lib/biblia/book-authorship'
import { BIBLE_SOURCE_API, canCompareVerseNumbers, comparisonNotice, originalBibleEdition } from '@/lib/biblia/verse-compare'
import { mostrarToast } from '@/lib/ui/toast'

const API = BIBLE_SOURCE_API
const POS_KEY = 'vida-biblia-posicion'
const PREF_KEY = 'vida-biblia-preferencias'
const COMPARE_MODE_KEY = 'vida-biblia-modo-comparacion'

type Traduccion = { id: string; name: string; language: string; shortName?: string }
type Libro = { id: string; name: string; numberOfChapters: number; chapterNumbers?: number[] }
const LIBROS_VACIOS: Libro[] = []
function capitulosDelLibro(libro: Libro): number[] {
  return libro.chapterNumbers?.length ? libro.chapterNumbers : Array.from({length:libro.numberOfChapters}, (_, index) => index + 1)
}
type VersoApi = { type: string; number?: number; content?: unknown[] }
type Verso = { n: number; t: string }
type ResultadoVersion = { traduccion: Traduccion; texto: string; disponible: boolean }
type ModoLectura = 'claro' | 'oscuro' | 'sepia'
type ModoComparacion = 'dos' | 'todas'
type Preferencias = { modo: ModoLectura; fuente: number; fichaPalabras?: WordCardSize }
type Posicion = { trad: string; libro: string; capitulo: number; verso?: number|null; seleccion?: number[]; readingVerse?:number }
type Vista = 'leer' | 'estudio' | 'comparar' | 'notas'

type Props = {
  userId?:string
  modo?: 'general' | 'pastoral'
  paqueteId?: string
  versiculosProyecto?: Array<{ id: string; referencia: string; texto: string; traduccion: string }>
  onEliminarVersiculo?: (id: string) => void
  eliminandoId?: string | null
  onProyectoActualizado?: () => void
}

function textoDeContenido(content: unknown[] | undefined): string {
  if (!Array.isArray(content)) return ''
  return content.map((parte) => {
    if (typeof parte === 'string') return parte
    if (parte && typeof parte === 'object' && 'text' in (parte as Record<string, unknown>)) {
      return String((parte as Record<string, unknown>).text)
    }
    return ''
  }).join(' ').replace(/\s+/g, ' ').trim()
}

function textoDeVerso(v: VersoApi): string {
  return textoDeContenido(v.content)
}

function leerJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : fallback
  } catch {
    return fallback
  }
}

function nombreTraduccion(t: Traduccion): string {
  if (!t.shortName || t.shortName === t.name) return t.name
  return `${t.name} (${t.shortName})`
}

function etiquetaTraduccion(t: Traduccion | undefined): string {
  if (!t) return 'Biblia'
  const corta = (t.shortName || '').trim()
  if (corta && corta.length <= 12) return corta.toUpperCase()
  const iniciales = t.name.split(/\s+/).filter(Boolean).map(p => p[0]).join('').replace(/[^a-z0-9]/gi, '')
  return (iniciales.slice(0, 8) || t.name.slice(0, 10)).toUpperCase()
}

function esModoLectura(value: string | undefined): value is ModoLectura {
  return value === 'claro' || value === 'oscuro' || value === 'sepia'
}

function TranslationPicker({
  label,
  value,
  translations,
  onChange,
  className,
  compact = false,
}: {
  label: string
  value: string
  translations: Traduccion[]
  onChange: (value: string) => void
  className: string
  compact?: boolean
}) {
  const selected = translations.find(t => t.id === value)
  return (
    <label className="block min-w-0">
      {!compact && <span className="mb-1 block text-[11px] font-black uppercase tracking-wide opacity-70">{label}</span>}
      <span className={`relative flex h-12 min-w-0 items-center justify-center rounded-2xl border px-9 text-center text-sm font-black ${className}`} title={selected ? nombreTraduccion(selected) : label}>
        <span className="truncate">{etiquetaTraduccion(selected)}</span>
        <ChevronDown className="absolute right-3 h-4 w-4 opacity-70" aria-hidden="true" />
        <select
          aria-label={label}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        >
          {translations.map(t => <option key={t.id} value={t.id}>{nombreTraduccion(t)}</option>)}
        </select>
      </span>
    </label>
  )
}

export default function BibliaClient({
  modo = 'general',
  paqueteId,
  versiculosProyecto = [],
  onEliminarVersiculo,
  eliminandoId,
  onProyectoActualizado,
  userId,
}: Props) {
  const router=useRouter()
  const [sendingNote,setSendingNote]=useState(false)
  const lastNoteSend=useRef({key:'',at:0})
  const [penOptions,setPenOptions]=useState<MarkerPreferences>(DEFAULT_MARKER)
  const esPastoral = modo === 'pastoral'
  const [interaction,setInteraction]=useState<BibleInteraction>('leer')
  const [highlightState,setHighlightState]=useState<{owner?:string;marks:BibleHighlight[]}>({marks:[]})
  const highlights=highlightState.owner===userId?highlightState.marks:[]
  const setHighlights=useCallback((marks:BibleHighlight[])=>setHighlightState({owner:userId,marks}),[userId])
  const [traducciones, setTraducciones] = useState<Traduccion[]>([])
  const [trad, setTrad] = useState('')
  const [tradComparada, setTradComparada] = useState('')
  const [catalogo, setCatalogo] = useState<{trad:string;libros:Libro[]}|null>(null)
  const libros = catalogo?.trad===trad ? catalogo.libros : LIBROS_VACIOS
  const [reintentoBiblioteca, reintentarBiblioteca] = useState(0)
  const [reintentoLibros, reintentarLibros] = useState(0)
  const [reintentoCapitulo, reintentarCapitulo] = useState(0)
  const [libro, setLibro] = useState('')
  const [capitulo, setCapitulo] = useState(1)
  const [versos, setVersos] = useState<Verso[]>([])
  const [versosComparados, setVersosComparados] = useState<Verso[]>([])
  const [subtituloCapitulo, setSubtituloCapitulo] = useState('')
  const [modoComparacion, setModoComparacion] = useState<ModoComparacion>('dos')
  const [resultadosTodas, setResultadosTodas] = useState<ResultadoVersion[]>([])
  const [cargandoTodas, setCargandoTodas] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [cargandoComparacion, setCargandoComparacion] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const speechGeneration = useRef(0)
  const [leyendo, setLeyendo] = useState(false)
  const capituloListoRef = useRef('')
  const referenciaPendiente = useRef<UsoDePalabra | null>(null)
  const [comparisonSlots, setComparisonSlots] = useState<Record<string,HTMLDivElement>>({})
  const slotCallbacks = useRef(new Map<string,(node:HTMLDivElement|null)=>void>())
  const comparisonRef = (key:string) => {
    if(!slotCallbacks.current.has(key))slotCallbacks.current.set(key,node=>setComparisonSlots(previous=>{
      if(previous[key]===node||(!node&&!previous[key]))return previous
      const next={...previous};if(node)next[key]=node;else delete next[key];return next
    }))
    return slotCallbacks.current.get(key)!
  }
  const [selectionOptions, setSelectionOptions] = useState(DEFAULT_SELECTION)
  const [comparandoVerso, setComparandoVerso] = useState<number | null>(null)
  const [mostrarAccionesSeleccion, setMostrarAccionesSeleccion] = useState(esPastoral)
  const chapterSelectionRef=useRef('')
  const [wordRequest,setWordRequest]=useState<{verse:number;term:string;sequence:number;anchor:HTMLElement;data?:WordStudyResult;translationId?:string}|null>(null)
  const [inlineWords,setInlineWords]=useState(true)
  const [seleccion, setSeleccion] = useState<Set<number>>(new Set())
  const [working,setWorking]=useState<{owner:string;items:WorkingVerse[]}>({owner:'',items:[]})
  const workingItems=useMemo(()=>working.owner===(userId??'')?working.items:[],[working,userId])
  useEffect(()=>{
    if(!userId)return
    let active=true
    const load=()=>{try{const items=readWorkingSelection(userId);if(active)setWorking({owner:userId,items})}catch{if(active)mostrarToast('No se pudo recuperar la selección guardada en este dispositivo.','error')}}
    void Promise.resolve().then(load)
    const storage=(event:StorageEvent)=>{if(event.key===selectionKey(userId))load()}
    window.addEventListener('storage',storage);return()=>{active=false;window.removeEventListener('storage',storage)}
  },[userId])
  const updateWorking=(items:WorkingVerse[])=>{
    if(userId&&!saveWorkingSelection(userId,items)){mostrarToast('No se pudo guardar la selección en este dispositivo.','error');return false}
    setWorking({owner:userId??'',items});return true
  }

  const restaurarRef = useRef<Posicion | null>(null)
  const [mostrarAjustes, setMostrarAjustes] = useState(false)
  const [versoSel, setVersoSel] = useState<number | null>(null)
  const [confirmedChapterFavorites,setConfirmedChapterFavorites]=useState<{owner:string;key:string;values:Set<number>}|null>(null)
  const [pendingFavorites,setPendingFavorites]=useState<{owner:string;values:Record<string,{operation:number;desired:boolean}>}|null>(null)
  const pendingFavoritesRef=useRef(pendingFavorites)
  const favoriteRevision=useRef(0)
  const [mostrarFavoritos, setMostrarFavoritos] = useState(false)
  const favoriteQueue=useRef<Promise<void>>(Promise.resolve())
  const [modoLectura, setModoLectura] = useState<ModoLectura>('claro')
  const [tamanoFuente, setTamanoFuente] = useState(18)
  const [tamanoFicha, setTamanoFicha] = useState<WordCardSize>('normal')
  const [preferenciasListas, setPreferenciasListas] = useState(esPastoral)
  const [mostrarTamano, setMostrarTamano] = useState(false)
  const [vista, setVistaState] = useState<Vista>('leer')
  const [visited,setVisited]=useState<Record<Vista,boolean>>({leer:true,estudio:false,comparar:false,notas:false})
  const tabPositions=useRef<Partial<Record<Vista,number>>>({})
  const tabRestore=useRef<number|null>(null)
  const savedUi=useRef<WorkspaceUi|null>(null)
  const pendingInitialScroll=useRef(false)
  const initialReadingVerse=useRef<number|undefined>(undefined)
  const readingPosition=useRef<{key:string;verse?:number}>({key:''})
  const deepLink=useRef<{book:string;chapter:number;verse?:number}|null>(null)
  const compareScroll=useRef(0)
  const comparisonListRef=useRef<HTMLDivElement>(null)
  const setVista=(next:Vista,restore=false)=>{
    if(next===vista)return
    tabPositions.current[vista]=window.scrollY
    tabRestore.current=restore?tabPositions.current[next]??null:null
    if(next==='leer'&&initialReadingVerse.current){const n=initialReadingVerse.current;initialReadingVerse.current=undefined;if(tabRestore.current===null)requestAnimationFrame(()=>document.getElementById('versiculo-'+n)?.scrollIntoView({block:'center'}))}
    setVisited(previous=>previous[next]?previous:{...previous,[next]:true})
    setVistaState(next)
  }
  useLayoutEffect(()=>{
    if(pendingInitialScroll.current)return
    const position=tabRestore.current
    tabRestore.current=null
    if(position!==null&&Math.abs(window.scrollY-position)>1)window.scrollTo({top:position,behavior:'instant'})
  },[vista])
  const [studyEntry,setStudyEntry]=useState<{key:string;target:StudyTarget|null;revision:number}|null>(null)
  const [voces, setVoces] = useState<SpeechSynthesisVoice[]>([])
  const [vozSeleccionada, setVozSeleccionada] = useState('')
  const [isPending, startTransition] = useTransition()
  const saltoRef = useRef<Posicion | null>(null)
  const listoRef = useRef(false)

  useLayoutEffect(() => {
    if (esPastoral) return
    const prefs = leerJson<Preferencias>(PREF_KEY, { modo: 'claro', fuente: 18 })
    const modoInicial = esModoLectura(prefs.modo) ? prefs.modo : 'claro'
    document.documentElement.dataset.bibliaTema = modoInicial
    document.body.dataset.bibliaTema = modoInicial
    setModoLectura(modoInicial)
    setTamanoFuente(Math.min(28, Math.max(15, Number(prefs.fuente) || 18)))
    setTamanoFicha(prefs.fichaPalabras === 'grande' || prefs.fichaPalabras === 'muy-grande' ? prefs.fichaPalabras : 'normal')
    const ui=readWorkspace<WorkspaceUi>(userId,'ui')
    savedUi.current=ui
    const params=new URLSearchParams(window.location.search)
    const requestedBook=params.get('book'),requestedChapter=Number(params.get('chapter')),requestedVerse=Number(params.get('verse'))
    if(requestedBook&&Number.isInteger(requestedChapter)&&requestedChapter>0)deepLink.current={book:requestedBook,chapter:requestedChapter,...(Number.isInteger(requestedVerse)&&requestedVerse>0?{verse:requestedVerse}:{})}
    if(ui&&validTab(ui.vista)){
      tabPositions.current=ui.positions??{}
      compareScroll.current=ui.compareScroll??0
      if(!deepLink.current){setVistaState(ui.vista);setVisited({...ui.visited,leer:true,[ui.vista]:true});pendingInitialScroll.current=true}
    }
    setModoComparacion(ui?.modoComparacion??(localStorage.getItem(COMPARE_MODE_KEY) === 'todas' ? 'todas' : 'dos'))
    setSelectionOptions(selectionPreferences(leerJson('vida-biblia-seleccion-v1',null)))
    setPenOptions(markerPreferences(leerJson('vida-biblia-marcador-v1',null)))
    setPreferenciasListas(true)
  }, [esPastoral,userId])

  useEffect(() => {
    if (!preferenciasListas || esPastoral) return
    try { localStorage.setItem('vida-biblia-seleccion-v1',JSON.stringify(selectionOptions));localStorage.setItem('vida-biblia-marcador-v1',JSON.stringify(penOptions)) } catch {}
    try { localStorage.setItem(PREF_KEY, JSON.stringify({ modo: modoLectura, fuente: tamanoFuente, fichaPalabras: tamanoFicha })) } catch {}
  }, [modoLectura, tamanoFuente, tamanoFicha, preferenciasListas, esPastoral, selectionOptions,penOptions])

  useEffect(() => {
    if (esPastoral||!preferenciasListas) return
    try { localStorage.setItem(COMPARE_MODE_KEY, modoComparacion) } catch {}
  }, [modoComparacion, esPastoral,preferenciasListas])

  useEffect(() => {
    const cargarVoces = () => {
      const disponibles = window.speechSynthesis?.getVoices().filter(v => v.lang.toLowerCase().startsWith('es')) ?? []
      setVoces(disponibles)
      setVozSeleccionada(prev => prev && disponibles.some(v => v.name === prev) ? prev : disponibles.find(v => /paulina/i.test(v.name))?.name ?? disponibles[0]?.name ?? '')
    }
    cargarVoces()
    window.speechSynthesis?.addEventListener('voiceschanged', cargarVoces)
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', cargarVoces)
  }, [])

  useEffect(() => {
    saltoRef.current = !esPastoral?(readReaderPosition(userId)??leerJson<Posicion | null>(POS_KEY,null)):leerJson<Posicion | null>(POS_KEY,null)
    const link=deepLink.current
    if(link)saltoRef.current={trad:saltoRef.current?.trad??'',libro:link.book,capitulo:link.chapter,verso:link.verse,readingVerse:link.verse,seleccion:link.verse?[link.verse]:[]}
    const controller = new AbortController()
    fetch(`${API}/available_translations.json`, {signal:controller.signal}).then(r => {
      if (!r.ok) throw new Error('translations')
      return r.json()
    }).then(d => {
      if (controller.signal.aborted) return
      const todas: Traduccion[] = Array.isArray(d.translations) ? d.translations : []
      const lista = [...todas.filter(t => t.language === 'spa' || t.language === 'es'), ...todas.filter(t => ['eng', 'en'].includes(t.language)).slice(0, 3), ...todas.filter(t => originalBibleEdition(t.id))]
      if (!lista.length) throw new Error('translations')
      setTraducciones(lista)
      const guardada = saltoRef.current
      const reinaValera = lista.find(t => /reina[ -]?valera.*1909|rv1909|rvr1909/i.test(`${t.name} ${t.shortName ?? ''} ${t.id}`))
      const inicial = guardada && lista.some(t => t.id === guardada.trad) ? guardada.trad : reinaValera?.id ?? lista[0]?.id ?? ''
      setTrad(inicial)
      const compared=savedUi.current?.tradComparada
      setTradComparada(compared&&compared!==inicial&&lista.some(t=>t.id===compared)?compared:lista.find(t => t.id !== inicial)?.id ?? '')
    }).catch(() => {
      if (controller.signal.aborted) return
      setCargando(false)
      setError('No se pudo conectar con la biblioteca bíblica.')
    })
    return () => controller.abort()
  }, [reintentoBiblioteca,esPastoral,userId])

  useEffect(() => {
    if (!trad) return
    const controller = new AbortController()
    capituloListoRef.current = ''
    fetch(`${API}/${trad}/books.json`, {signal:controller.signal}).then(r => {
      if (!r.ok) throw new Error('books')
      return r.json()
    }).then(d => {
      if (controller.signal.aborted) return
      const bs: Libro[] = Array.isArray(d.books)
        ? d.books.filter((book:Libro) => book?.id && Number.isInteger(book.numberOfChapters) && book.numberOfChapters > 0)
        : []
      if (!bs.length) throw new Error('books')
      setCatalogo({trad,libros:bs})
    }).catch(() => {
      if (controller.signal.aborted) return
      setCargando(false)
      setError('No se pudieron cargar los libros.')
    })
    return () => controller.abort()
  }, [trad, reintentoLibros])

  useEffect(() => {
    if (!libros.length) return
    const salto = saltoRef.current
    if (salto) {
      saltoRef.current = null
      const normalize=(value:string)=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'')
      const destino = libros.find(book => book.id.toLowerCase() === salto.libro.toLowerCase()||normalize(book.name)===normalize(salto.libro))
      if (destino) {
        const disponibles = capitulosDelLibro(destino)
        const chapter = disponibles.includes(salto.capitulo) ? salto.capitulo : disponibles[0]
        setLibro(destino.id)
        setCapitulo(chapter)
        restaurarRef.current = chapter === salto.capitulo ? {...salto,libro:destino.id,trad} : null
        listoRef.current = true
        return
      }
    }
    const actual = libros.find(book => book.id === libro)
    if (!actual) {
      setLibro(libros[0].id)
      setCapitulo(capitulosDelLibro(libros[0])[0])
    } else {
      const disponibles = capitulosDelLibro(actual)
      if (!disponibles.includes(capitulo)) setCapitulo(disponibles[0])
    }
    listoRef.current = true
  }, [libros, libro, capitulo, trad])

  useEffect(() => {
    if (tradComparada === trad || !traducciones.some(t => t.id === tradComparada)) {
      setTradComparada(traducciones.find(t => t.id !== trad)?.id ?? '')
    }
  }, [trad, tradComparada, traducciones])

  const libroActual = useMemo(() => libros.find(b => b.id === libro), [libros, libro])
  const capitulosDisponibles = libroActual ? capitulosDelLibro(libroActual) : []
  const indiceCapitulo = capitulosDisponibles.indexOf(capitulo)
  const edicionOriginal = originalBibleEdition(trad)
  const traduccionActual = useMemo(() => traducciones.find(t => t.id === trad), [traducciones, trad])
  const traduccionComparada = useMemo(() => traducciones.find(t => t.id === tradComparada), [traducciones, tradComparada])
  const autoria = useMemo(() => getBookAuthorship(libroActual?.name), [libroActual?.name])
  const pasaje = `${libroActual?.name ?? ''} ${capitulo}`
  const pasajeEstudio = versoSel ? `${pasaje}:${versoSel}` : pasaje
  const numeroComparacion = versoSel ?? versos[0]?.n ?? 1

  useEffect(() => {
    if (!trad || !libroActual || !capitulosDelLibro(libroActual).includes(capitulo)) return
    const controller = new AbortController()
    setCargando(true)
    setError(null)
    const chapterKey=`${libro}:${capitulo}`
    if(chapterSelectionRef.current!==chapterKey){
      setVersoSel(null);setSeleccion(new Set());setComparandoVerso(null);setWordRequest(null)
    }
    chapterSelectionRef.current=chapterKey
    setMostrarFavoritos(false)
    setSubtituloCapitulo('')
    window.speechSynthesis?.cancel()
    setLeyendo(false)
    fetch(`${API}/${trad}/${libro}/${capitulo}.json`, {signal:controller.signal}).then(r => {
      if (!r.ok) throw new Error('chapter')
      return r.json()
    }).then(d => {
      if (controller.signal.aborted) return
      const contenido: VersoApi[] = Array.isArray(d.chapter?.content) ? d.chapter.content : []
      const lectura = contenido.filter(c => c.type === 'verse' && typeof c.number === 'number')
        .map(c => ({ n: c.number as number, t: textoDeVerso(c) })).filter(verse => verse.t)
      if (!lectura.length) throw new Error('chapter')
      capituloListoRef.current = `${trad}:${libro}:${capitulo}`
      const subtitulo = contenido.find(c => c.type === 'hebrew_subtitle')
      setSubtituloCapitulo(subtitulo ? textoDeContenido(subtitulo.content) : '')
      setVersos(lectura)
    }).catch(() => {
      if (!controller.signal.aborted) setError('No se pudo cargar el capítulo.')
    }).finally(() => {
      if (!controller.signal.aborted) setCargando(false)
    })
    return () => controller.abort()
  }, [trad, libro, libroActual, capitulo, reintentoCapitulo])

  useEffect(()=>{
    if(!trad||!libro||!userId)return
    let active=true
    const revision=favoriteRevision.current,key=`${trad}:${libro}:${capitulo}`
    favoritosDelCapitulo(trad,libro,capitulo).then(values=>{
      if(active&&bulkFavoriteOwner.current===userId&&revision===favoriteRevision.current)setConfirmedChapterFavorites({owner:userId,key,values:new Set(values)})
    }).catch(()=>{})
    return()=>{active=false}
  },[trad,libro,capitulo,userId])

  useEffect(() => {
    if (cargando || !versos.length || capituloListoRef.current !== `${trad}:${libro}:${capitulo}`) return
    const saved = restaurarRef.current
    const key=trad+':'+libro+':'+capitulo
    if(readingPosition.current.key!==key)readingPosition.current={key,verse:versos[0]?.n}
    if (saved && saved.libro === libro && saved.capitulo === capitulo) {
      restaurarRef.current = null
      const valid = new Set((saved.seleccion ?? (saved.verso?[saved.verso]:[])).filter(number => versos.some(verse => verse.n === number)))
      setSeleccion(valid)
      setVersoSel(saved.verso&&versos.some(v=>v.n===saved.verso)?saved.verso:null)
      const anchor=saved.readingVerse??saved.verso
      if(anchor&&versos.some(v=>v.n===anchor)){
        readingPosition.current={key,verse:anchor}
        if(vista==='leer'&&(!pendingInitialScroll.current||deepLink.current))requestAnimationFrame(()=>document.getElementById('versiculo-'+anchor)?.scrollIntoView({block:'center'}))
        else initialReadingVerse.current=anchor
      }
      if(deepLink.current){const url=new URL(window.location.href);for(const param of ['book','chapter','verse'])url.searchParams.delete(param);window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);deepLink.current=null}
      return
    }
    if (listoRef.current){
      const position={trad,libro,capitulo,verso:versoSel,seleccion:[...seleccion],readingVerse:readingPosition.current.verse}
      if(!esPastoral&&userId)writeWorkspace(userId,'position',position,true)
      else try{localStorage.setItem(POS_KEY,JSON.stringify(position))}catch{}
    }
  }, [cargando, versos, trad, libro, capitulo, versoSel, seleccion,esPastoral,userId,vista])

  // Wait for the active view to have its actual asynchronous content before restoring.
  useEffect(()=>{
    if(esPastoral||cargando||!pendingInitialScroll.current)return
    const position=tabPositions.current[vista]
    if(position===undefined){pendingInitialScroll.current=false;if(vista==='leer'&&initialReadingVerse.current){const n=initialReadingVerse.current;initialReadingVerse.current=undefined;requestAnimationFrame(()=>document.getElementById('versiculo-'+n)?.scrollIntoView({block:'center'}))}return}
    let done=false
    const restore=()=>{
      if(done)return
      const max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight)
      if(max+2<position)return
      done=true;window.scrollTo({top:position,behavior:'instant'});pendingInitialScroll.current=false
      if(vista==='leer'&&initialReadingVerse.current){const anchor=document.getElementById('versiculo-'+initialReadingVerse.current);const rect=anchor?.getBoundingClientRect();if(rect&&(rect.bottom<=100||rect.top>=window.innerHeight))anchor?.scrollIntoView({block:'center'});initialReadingVerse.current=undefined}
    }
    const observer=new ResizeObserver(restore)
    observer.observe(document.body)
    const frame=requestAnimationFrame(restore)
    const finish=()=>{done=true;pendingInitialScroll.current=false;observer.disconnect()}
    const timer=window.setTimeout(()=>{if(!done)window.scrollTo({top:Math.min(position,Math.max(0,document.documentElement.scrollHeight-window.innerHeight)),behavior:'instant'});finish()},3000)
    window.addEventListener('pointerdown',finish,{once:true});window.addEventListener('wheel',finish,{once:true})
    return()=>{cancelAnimationFrame(frame);clearTimeout(timer);observer.disconnect();window.removeEventListener('pointerdown',finish);window.removeEventListener('wheel',finish)}
  },[cargando,vista,esPastoral])

  useEffect(()=>{
    if(esPastoral||!userId||!preferenciasListas||cargando||!trad||capituloListoRef.current!==trad+':'+libro+':'+capitulo)return
    let frame=0
    const persist=(measure:boolean)=>{
      if(pendingInitialScroll.current)return
      if(measure)tabPositions.current[vista]=window.scrollY
      if(vista==='leer'&&measure){
        const verse=visibleReadingVerse(document.querySelectorAll<HTMLElement>('[id^="versiculo-"]'),Math.min(220,Math.round(window.innerHeight*.38)))
        if(verse)readingPosition.current={key:trad+':'+libro+':'+capitulo,verse}
      }
      writeWorkspace(userId,'ui',{vista,visited,positions:tabPositions.current,compareScroll:compareScroll.current,tradComparada,modoComparacion} satisfies WorkspaceUi)
      if(vista==='leer')writeWorkspace(userId,'position',{trad,libro,capitulo,verso:versoSel,seleccion:[...seleccion],readingVerse:readingPosition.current.verse},true)
    }
    const onScroll=()=>{if(!pendingInitialScroll.current)tabPositions.current[vista]=window.scrollY;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>persist(true))}
    const onHide=()=>persist(true)
    persist(false)
    window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('pagehide',onHide)
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',onScroll);window.removeEventListener('pagehide',onHide)}
  },[userId,esPastoral,preferenciasListas,cargando,trad,libro,capitulo,versoSel,seleccion,vista,visited,tradComparada,modoComparacion])
  useEffect(()=>{
    if(vista==='comparar'&&comparisonListRef.current&&!cargandoTodas)comparisonListRef.current.scrollTop=compareScroll.current
  },[vista,cargandoTodas,resultadosTodas])

  useEffect(() => {
    if (!visited.comparar || modoComparacion !== 'dos' || !tradComparada || !libro) return
    if (!canCompareVerseNumbers(trad, tradComparada, libro, capitulo)) return
    let activo = true
    setCargandoComparacion(true)
    setVersosComparados([])
    fetch(`${API}/${tradComparada}/${libro}/${capitulo}.json`).then(r => {
      if (!r.ok) throw new Error('comparison')
      return r.json()
    }).then(d => {
      if (!activo) return
      const contenido: VersoApi[] = d.chapter?.content ?? []
      setVersosComparados(contenido.filter(c => c.type === 'verse' && typeof c.number === 'number').map(c => ({ n: c.number as number, t: textoDeVerso(c) })))
    }).catch(() => activo && setVersosComparados([])).finally(() => activo && setCargandoComparacion(false))
    return () => { activo = false }
  }, [visited.comparar, modoComparacion, trad, tradComparada, libro, capitulo])

  useEffect(() => {
    if (!visited.comparar || modoComparacion !== 'todas' || !libro || !traducciones.length) return
    let activo = true
    setCargandoTodas(true)
    setResultadosTodas([])
    let indice = 0
    const resultados: ResultadoVersion[] = new Array(traducciones.length)

    const trabajador = async () => {
      while (indice < traducciones.length) {
        const actual = indice++
        const traduccion = traducciones[actual]
        const notice = comparisonNotice(trad, traduccion.id, libro, capitulo)
        if (notice) {
          resultados[actual] = { traduccion, texto: notice, disponible: false }
          continue
        }
        try {
          const respuesta = await fetch(`${API}/${traduccion.id}/${libro}/${capitulo}.json`)
          if (!respuesta.ok) throw new Error('chapter')
          const data = await respuesta.json()
          const contenido: VersoApi[] = data.chapter?.content ?? []
          const verso = contenido.find(item => item.type === 'verse' && item.number === numeroComparacion)
          const texto = verso ? textoDeVerso(verso) : ''
          resultados[actual] = { traduccion, texto: texto || 'No disponible en esta traducción.', disponible: Boolean(texto) }
        } catch {
          resultados[actual] = { traduccion, texto: 'No disponible en esta traducción.', disponible: false }
        }
      }
    }

    Promise.all(Array.from({ length: Math.min(4, traducciones.length) }, () => trabajador())).then(() => {
      if (activo) setResultadosTodas(resultados.filter(Boolean))
    }).finally(() => {
      if (activo) setCargandoTodas(false)
    })

    return () => { activo = false }
  }, [visited.comparar, modoComparacion, trad, libro, capitulo, numeroComparacion, traducciones])

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const hablar = (desde?: number,quotes?:BibleNoteQuote[]) => {
    const synth = window.speechSynthesis
    if (!synth) {mostrarToast('La lectura en voz alta no está disponible en este dispositivo.','error');return}
    const generation=++speechGeneration.current
    synth.cancel()
    const slots=[...document.querySelectorAll<HTMLElement>('[data-vida-bible-text="true"]')].filter(slot=>!slot.closest('[inert]')&&slot.getClientRects().length>0)
    const header=document.querySelector('select[aria-label="Libro de la Biblia"]')?.closest('.sticky')?.getBoundingClientRect().bottom??0
    const visible=slots.find(slot=>{const rect=slot.getBoundingClientRect();return rect.bottom>Math.max(0,header)&&rect.top<window.innerHeight})
    const start=Number(visible?.dataset.verse)||desde||versos[0]?.n||1
    const lista=audioVerses(versos,seleccion,start)
    if(!lista.length&&!quotes?.length)return
    const spokenQuotes=quotes?.map(item=>({...item,text:item.translation===trad&&item.book===libro&&item.chapter===capitulo?(slots.find(slot=>Number(slot.dataset.verse)===item.verse)?.textContent??item.text):item.text}))
    const text=spokenQuotes?spokenQuotes.map(item=>item.text).join(' '):lista.map(verse=>slots.find(slot=>Number(slot.dataset.verse)===verse.n)?.textContent??verse.t).join(' ')
    if(!text)return
    const languages = new Set(spokenQuotes?.length
      ? spokenQuotes.map(item => originalBibleEdition(item.translation)?.lang)
      : [edicionOriginal?.lang])
    const originalLanguage = languages.values().next().value
    if (languages.size > 1) {
      setLeyendo(false)
      mostrarToast('Selecciona versículos de un solo idioma original para escuchar la lectura.','error')
      return
    }
    const u = new SpeechSynthesisUtterance(originalLanguage ? text : spokenQuotes?spokenQuotes.map(item=>`${item.reference}. ${item.text}`).join(' '):`${pasaje}. ${text}`)
    const voz = voces.find(v => v.name === vozSeleccionada) ?? voces[0]
    if(voz){u.voice=voz;u.lang=voz.lang}else u.lang='es-ES'
    const deviceVoices = synth.getVoices()
    if (originalLanguage) {
      const match = originalLanguage === 'he' ? /^(he|iw)(-|$)/i : /^(el|grc)(-|$)/i
      const localVoices = deviceVoices.filter(voice => match.test(voice.lang))
      if (!localVoices.length) {
        setLeyendo(false)
        mostrarToast('Este dispositivo no tiene una voz disponible para este idioma.','error')
        return
      }
      u.voice=localVoices[0]
      u.lang=u.voice.lang
      configureBibleUtterance(u,localVoices)
    } else configureBibleUtterance(u,deviceVoices)
    u.onend = () => {if(generation===speechGeneration.current)setLeyendo(false)}
    u.onerror = event => {if(generation===speechGeneration.current){setLeyendo(false);if(event?.error!=='canceled'&&event?.error!=='interrupted')mostrarToast('No se pudo reproducir la lectura. Revisa la voz elegida.','error')}}
    synth.speak(u)
    setLeyendo(true)
  }

  const cambiarLibro = (id: string) => {
    const destino=libros.find(book=>book.id===id)
    if(!destino)return
    setLibro(id)
    setCapitulo(capitulosDelLibro(destino)[0])
  }
  const cambiarTrad = (id: string) => {
    if (id === trad) return
    setCargando(true)
    setError(null)
    setWordRequest(null)
    if (!canCompareVerseNumbers(trad, id, libro, capitulo)) {
      setVersoSel(null)
      setSeleccion(new Set())
      setComparandoVerso(null)
    }
    setTrad(id)
  }
  const reintentarLectura = () => {
    setCargando(true)
    setError(null)
    if (!traducciones.length) reintentarBiblioteca(value => value + 1)
    else if (!libros.length) reintentarLibros(value => value + 1)
    else reintentarCapitulo(value => value + 1)
  }
  const irAVersiculo = (numero: number) => {
    if (!numero) return
    setSeleccion(previous=>previous.has(numero)?previous:new Set([numero]))
    setVersoSel(numero)
    requestAnimationFrame(() => document.getElementById(`versiculo-${numero}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }
  const abrirConcordancia = (ref: UsoDePalabra) => {
    const destino = libros.find(book => book.id === ref.bookCode)
    if (!destino || !capitulosDelLibro(destino).includes(ref.chapter)) {
      mostrarToast('Este pasaje no está disponible en la versión actual','error')
      return
    }
    if (libro === ref.bookCode && capitulo === ref.chapter) { irAVersiculo(ref.verse); return }
    referenciaPendiente.current = ref
    setLibro(ref.bookCode)
    setCapitulo(ref.chapter)
  }

  useEffect(() => {
    const ref = referenciaPendiente.current
    if (capituloListoRef.current !== `${trad}:${libro}:${capitulo}` || cargando || error || !ref || ref.bookCode !== libro || ref.chapter !== capitulo || !versos.some(verse => verse.n === ref.verse)) return
    referenciaPendiente.current = null
    setSeleccion(new Set([ref.verse]))
    setVersoSel(ref.verse)
    requestAnimationFrame(() => document.getElementById(`versiculo-${ref.verse}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
  }, [cargando, error, trad, libro, capitulo, versos])

  useEffect(()=>{
    if(esPastoral||cargando||capituloListoRef.current!==`${trad}:${libro}:${capitulo}`)return
    const local=working.owner===(userId??'')?working.items:[]
    setSeleccion(new Set(local.filter(item=>item.book===libro&&item.chapter===capitulo&&versos.some(verse=>verse.n===item.verse)).map(item=>item.verse)))
  },[working,userId,libro,capitulo,trad,cargando,versos,esPastoral])
  const changeSelectionMode=(multiple:boolean)=>{
    if(!multiple&&seleccion.size>1){
      const keep=versoSel&&seleccion.has(versoSel)?versoSel:[...seleccion].at(-1)!
      const verse=versos.find(item=>item.n===keep)
      if(verse&&!esPastoral){const chosen=workingItems.filter(item=>item.book===libro&&item.chapter===capitulo&&item.verse===keep);if(!updateWorking(replaceChapterSelection(workingItems,libro,capitulo,chosen)))return}
      setSeleccion(new Set([keep]));setVersoSel(keep)
    }
    setSelectionOptions(previous=>({...previous,multiple}))
  }
  const clearWorking=()=>{if(!updateWorking([]))return;setSeleccion(new Set());setVersoSel(null);setComparandoVerso(null)}
  const removeWorking=(id:string)=>{
    const next=workingItems.filter(item=>item.id!==id)
    if(!updateWorking(next))return
    const local=next.filter(item=>item.book===libro&&item.chapter===capitulo)
    if(!local.some(item=>item.verse===versoSel))setVersoSel(local.at(-1)?.verse??null)
    if(!local.length)setComparandoVerso(null)
  }
  const visitWorking=(item:BibleNoteQuote)=>{
    if(!item.book||!item.chapter)return
    const destino=libros.find(book=>book.id===item.book)
    if(!destino||!capitulosDelLibro(destino).includes(item.chapter)){
      mostrarToast('Este pasaje no está disponible en la versión actual','error')
      return
    }
    referenciaPendiente.current={bookCode:item.book,bookName:item.reference,chapter:item.chapter,verse:item.verse}
    if(libro===item.book&&capitulo===item.chapter){setVersoSel(item.verse);requestAnimationFrame(()=>document.getElementById(`versiculo-${item.verse}`)?.scrollIntoView({block:'center',behavior:'smooth'}))}
    else{setLibro(item.book);setCapitulo(item.chapter)}
  }
  const cambiarInteraccion = (mode: BibleInteraction) => {
    if (mode === 'seleccionar') setMostrarAccionesSeleccion(true)
    if (mode !== 'leer') setWordRequest(null)
    if (mode !== 'seleccionar' && (interaction === 'seleccionar' || mode === 'marcador')) {
      setMostrarAccionesSeleccion(false)
      setComparandoVerso(null)
    }
    setInteraction(mode)
  }
  const tocarVersiculo = (number: number) => {
    const next = toggleVerseSelection(seleccion,number,selectionOptions.multiple)
    if(!esPastoral){
      const chosen=versos.filter(verse=>next.has(verse.n)).map(verse=>({id:`${libro}:${capitulo}:${verse.n}`,book:libro,chapter:capitulo,verse:verse.n,reference:`${pasaje}:${verse.n}`,text:verse.t,translation:trad,translationName:traduccionActual?.shortName??traduccionActual?.name??trad}))
      if(!updateWorking(replaceChapterSelection(workingItems,libro,capitulo,chosen)))return
    }
    setMostrarAccionesSeleccion(true)
    setSeleccion(next)
    setVersoSel(next.has(number) ? number : [...next].at(-1) ?? null)
    if (!next.size) setComparandoVerso(null)
  }
  const textosSeleccionados = versos.filter(verse => seleccion.has(verse.n))
  const studyKey=`${trad}:${libro}:${capitulo}`
  const studyChoices= !cargando&&!error&&capituloListoRef.current===studyKey
    ? localStudyChoices(libro,libroActual?.name??libro,capitulo,versos,seleccion,versoSel)
    : []
  const menuVerse=mostrarAccionesSeleccion ? textosSeleccionados.at(-1)?.n??null : null
  const wordVerse=wordRequest?.verse
  const wordTranslation=traducciones.find(item=>item.id===wordRequest?.translationId)??traduccionActual
  const referenciaSeleccion = textosSeleccionados.length > 1 ? `${pasaje}:${verseNumbersLabel(textosSeleccionados.map(verse => verse.n))}` : pasajeEstudio
  const contenidoSeleccion = textosSeleccionados.map(verse => `${verse.n}. ${verse.t}`).join('\n')
  const detenerAudio = () => { speechGeneration.current++;window.speechSynthesis?.cancel(); setLeyendo(false) }

  const sendNoteGroup=async(items:BibleNoteQuote[])=>{
    if(!items.length||sendingNote)return
    const key=items.map(item=>`${item.translation}:${item.reference}:${item.text}`).join('|')
    if(lastNoteSend.current.key===key&&Date.now()-lastNoteSend.current.at<1500)return
    lastNoteSend.current={key,at:Date.now()}
    if(!userId){mostrarToast('Inicia sesión para guardar la nota.','error');return}
    setSendingNote(true)
    try{
      const sameChapter=items.every(item=>item.reference.replace(/:\d+$/,'')===items[0].reference.replace(/:\d+$/,''))
      const reference=sameChapter?`${items[0].reference.replace(/:\d+$/,'')}:${verseNumbersLabel(items.map(item=>item.verse))}`:`Selección bíblica · ${items.length} versículos`
      const contenido=items.map(item=>`${item.reference} · ${traducciones.find(version=>version.id===item.translation)?.shortName||traducciones.find(version=>version.id===item.translation)?.name||'Biblia'}\n${item.text}`).join('\n\n')
      const note=crearNotaBiblicaLocal({titulo:reference,referencia:reference,pasajeNormalizado:reference,contenido,tipo:'versiculo',origen:'biblia_notas',contexto:{seleccionBiblica:items.map(item=>({reference:item.reference,verse:item.verse,translation:item.translation}))}})
      const existing=leerNotasBiblicasLocales(userId)
      if(!guardarNotasBiblicasLocales([note,...existing],userId))throw new Error('note-save')
      const returnTo=`/biblia?${new URLSearchParams({book:libro,chapter:String(capitulo),...(versoSel?{verse:String(versoSel)}:{})})}`
      router.push(rememberNotebookVisit(notebookHref(returnTo,note.id)))
    }catch{lastNoteSend.current={key:'',at:0};mostrarToast('No se pudo guardar la nota.','error')}finally{setSendingNote(false)}
  }
  const noteSelection:BibleNoteQuote[]=textosSeleccionados.map(verse=>({id:`${trad}:${verse.n}`,reference:`${pasaje}:${verse.n}`,text:verse.t,verse:verse.n,translation:trad}))

  useEffect(()=>{const stop=()=>{speechGeneration.current++;window.speechSynthesis?.cancel();setLeyendo(false)};window.addEventListener(AUDIO_CHANGED,stop);return()=>window.removeEventListener(AUDIO_CHANGED,stop)},[])

  const [favoriteKnowledge,setFavoriteKnowledge]=useState<{owner:string;values:Record<string,boolean>}>({owner:'',values:{}})
  useEffect(()=>{
    if(!userId)return
    let active=true
    const revision=favoriteRevision.current,known=favoriteKnowledge.owner===userId?favoriteKnowledge.values:{}
    const groups=new Map<string,WorkingVerse[]>()
    for(const item of workingItems){const key=`${item.translation}:${item.book}:${item.chapter}`;if(key===`${trad}:${libro}:${capitulo}`||typeof known[`${key}:${item.verse}`]==='boolean')continue;groups.set(key,[...(groups.get(key)??[]),item])}
    const entries=[...groups.entries()]
    if(!entries.length)return
    const load=async()=>{
      let index=0;const updates:Record<string,boolean>={}
      const worker=async()=>{while(index<entries.length){if(!active||revision!==favoriteRevision.current)return;const [position,items]=entries[index++];try{const first=items[0],values=new Set(await favoritosDelCapitulo(first.translation,first.book,first.chapter));for(const item of items)updates[`${position}:${item.verse}`]=values.has(item.verse)}catch{}}}
      await Promise.all([worker(),worker()])
      if(active&&revision===favoriteRevision.current&&Object.keys(updates).length)setFavoriteKnowledge(previous=>({owner:userId,values:{...(previous.owner===userId?previous.values:{}),...updates}}))
    }
    void load();return()=>{active=false}
  },[workingItems,userId,trad,libro,capitulo,favoriteKnowledge])

  const bulkFavoriteOwner=useRef(userId)
  useEffect(()=>{bulkFavoriteOwner.current=userId;return()=>{bulkFavoriteOwner.current=undefined}},[userId])
  useEffect(()=>{
    const native=(event:Event)=>{if((event.target as Element)?.closest?.('[data-vida-favorite-owner="react"]')){event.preventDefault();window.getSelection()?.removeAllRanges()}}
    document.addEventListener('selectstart',native,true);document.addEventListener('contextmenu',native,true)
    return()=>{document.removeEventListener('selectstart',native,true);document.removeEventListener('contextmenu',native,true)}
  },[])
  const visibleFavoriteChapter=`${trad}:${libro}:${capitulo}`
  const favoritesForView=pendingFavorites?.owner===userId?pendingFavorites?.values:undefined
  const chapterFavorites=confirmedChapterFavorites?.owner===userId&&confirmedChapterFavorites?.key===visibleFavoriteChapter?confirmedChapterFavorites.values:undefined
  const favoritos=new Set(chapterFavorites)
  for(const [key,state] of Object.entries(favoritesForView??{})){
    if(key.slice(0,key.lastIndexOf(':'))!==visibleFavoriteChapter)continue
    const verse=Number(key.slice(key.lastIndexOf(':')+1))
    if(state.desired)favoritos.add(verse);else favoritos.delete(verse)
  }
  const isFavorite=(item:WorkingVerse,pending=favoritesForView)=>{
    const chapter=`${item.translation}:${item.book}:${item.chapter}`,key=`${chapter}:${item.verse}`
    return pending?.[key]?.desired??(chapter===visibleFavoriteChapter&&chapterFavorites?chapterFavorites.has(item.verse):favoriteKnowledge.owner===userId&&favoriteKnowledge.values[key]===true)
  }
  const replacePendingFavorites=(values:Record<string,{operation:number;desired:boolean}>,owner:string)=>{
    const snapshot={owner,values}
    pendingFavoritesRef.current=snapshot
    setPendingFavorites(snapshot)
  }
  const marcarFavorito=async(v:Verso,button:HTMLButtonElement)=>{
    if(!userId){mostrarToast('Inicia sesión para guardar favoritos.','error');return}
    const items:WorkingVerse[]=workingItems.length?[...workingItems]:[{id:`${libro}:${capitulo}:${v.n}`,book:libro,chapter:capitulo,verse:v.n,reference:`${pasaje}:${v.n}`,text:v.t,translation:trad}]
    const chapterKey=(item:WorkingVerse)=>`${item.translation}:${item.book}:${item.chapter}`
    const verseKey=(item:WorkingVerse)=>`${chapterKey(item)}:${item.verse}`
    const pending=pendingFavoritesRef.current?.owner===userId?pendingFavoritesRef.current.values:{}
    const adding=!items.every(item=>isFavorite(item,pending))
    const operation=++favoriteRevision.current
    replacePendingFavorites({...pending,...Object.fromEntries(items.map(item=>[verseKey(item),{operation,desired:adding}]))},userId)
    hapticFeedback('mode')
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      button.getAnimations?.().forEach(animation=>animation.cancel())
      button.animate?.([{filter:'brightness(1)',boxShadow:'0 0 0 rgba(245,158,11,0)'},{offset:.12,backgroundColor:adding?'#fbbf24':'#fde68a',color:'#713f12',filter:adding?'brightness(1.2)':'brightness(.96)',boxShadow:adding?'0 0 10px 3px rgba(251,191,36,.7)':'none'},{filter:'brightness(1)',boxShadow:'0 0 0 rgba(245,158,11,0)'}],{duration:340,easing:'ease-out'})
    }
    const groups=new Map<string,WorkingVerse[]>()
    for(const item of items){const key=chapterKey(item);groups.set(key,[...(groups.get(key)??[]),item])}
    const finish=()=>{
      const current=pendingFavoritesRef.current
      if(bulkFavoriteOwner.current!==userId||current?.owner!==userId)return
      const values={...current.values}
      for(const item of items){const key=verseKey(item);if(values[key]?.operation===operation)delete values[key]}
      replacePendingFavorites(values,userId)
    }
    const run=async()=>{
      if(bulkFavoriteOwner.current!==userId)return
      const confirmed=new Map<string,boolean>()
      const snapshots=new Map<string,Set<number>>()
      try{
        for(const [key,group] of groups){
          const first=group[0],existing=new Set(await favoritosDelCapitulo(first.translation,first.book,first.chapter))
          if(bulkFavoriteOwner.current!==userId)return
          snapshots.set(key,existing)
          for(const item of group)confirmed.set(verseKey(item),existing.has(item.verse))
        }
      }catch{
        if(bulkFavoriteOwner.current===userId){finish();mostrarToast('No se pudieron consultar tus favoritos. No se cambió el grupo.','error')}
        return
      }
      let failed=0
      for(const item of items){
        if(bulkFavoriteOwner.current!==userId)return
        const key=verseKey(item)
        if(confirmed.get(key)===adding)continue
        try{
          const result=await toggleFavorito({traduccion:item.translation,libro_id:item.book,libro_nombre:item.reference.replace(/\s\d+:\d+$/,''),capitulo:item.chapter,verso:item.verse,texto:item.text},adding,adding)
          if('error' in result)throw Error('favorite')
          confirmed.set(key,result.favorito)
          const group=snapshots.get(chapterKey(item))
          if(result.favorito)group?.add(item.verse);else group?.delete(item.verse)
        }catch{failed++}
      }
      if(bulkFavoriteOwner.current!==userId)return
      setFavoriteKnowledge(previous=>({owner:userId,values:{...(previous.owner===userId?previous.values:{}),...Object.fromEntries(confirmed)}}))
      const current=capituloListoRef.current,values=snapshots.get(current)
      if(values)setConfirmedChapterFavorites({owner:userId,key:current,values})
      finish()
      if(failed)mostrarToast('No se pudieron cambiar algunos favoritos. Se restauró su estado confirmado.','error')
    }
    const queued=favoriteQueue.current.then(run,run);favoriteQueue.current=queued;await queued
  }

  const compartirVersiculo = async (referencia: string, texto: string) => {
    const contenido = `“${texto}”\n— ${referencia}\n\nCompartido desde Vida Internacional`
    try {
      if (navigator.share) await navigator.share({ title: referencia, text: contenido })
      else await navigator.clipboard.writeText(contenido)
    } catch (e) { if ((e as Error)?.name !== 'AbortError') mostrarToast('No se pudo compartir','error') }
  }

  const agregarAlProyecto = (v: Verso) => {
    if (!paqueteId || !libroActual) return
    const formData = new FormData()
    formData.set('libro_nombre', libroActual.name)
    formData.set('capitulo', String(capitulo))
    formData.set('verso', String(v.n))
    formData.set('texto', v.t)
    formData.set('traduccion', traduccionActual?.shortName || traduccionActual?.name || 'Biblia')
    startTransition(async () => {
      const resultado = await agregarVersiculoAlProyecto(paqueteId, formData)
      if (!resultado.success) return mostrarToast(resultado.error,'error')
      onProyectoActualizado?.()
    })
  }

  const tema = {
    claro: { page: 'bg-[#f7f7f4]', panel: 'bg-white border-slate-200', text: 'text-slate-800', title: 'text-slate-950', muted: 'text-slate-500', selected: 'bg-violet-50 ring-1 ring-violet-200', control: 'border-slate-200 bg-white text-slate-900', soft: 'bg-slate-100 text-slate-700', circle: 'border-slate-200 bg-white text-slate-700', divider: 'border-slate-200' },
    oscuro: { page: 'bg-slate-950', panel: 'bg-slate-900 border-slate-800', text: 'text-slate-100', title: 'text-white', muted: 'text-slate-400', selected: 'bg-violet-950/70 ring-1 ring-violet-700', control: 'border-slate-700 bg-slate-900 text-white', soft: 'bg-slate-800 text-slate-100', circle: 'border-slate-700 bg-slate-900 text-white', divider: 'border-slate-800' },
    sepia: { page: 'bg-[#efe5d0]', panel: 'bg-[#fffaf0] border-[#dac8a5]', text: 'text-[#493c2d]', title: 'text-[#2d241b]', muted: 'text-[#7d6b54]', selected: 'bg-[#ead9b5] ring-1 ring-[#c9ad78]', control: 'border-[#cdb991] bg-[#fff8e8] text-[#382d21]', soft: 'bg-[#ead9b5] text-[#493c2d]', circle: 'border-[#cdb991] bg-[#fff8e8] text-[#493c2d]', divider: 'border-[#dac8a5]' },
  }[modoLectura]

  const addToProjectClass = 'col-span-2 min-h-11 rounded-xl bg-violet-600 text-xs font-bold text-white'
  const studyLinkClass = 'flex min-h-11 items-center justify-center rounded-xl bg-[#C0392B] text-xs font-bold text-white'
  const openStudy = (target:StudyTarget|null=null) => {
    setStudyEntry(previous=>({key:studyKey,target,revision:(previous?.revision??0)+1}))
    setWordRequest(null)
    setVista('estudio')
  }
  const selectionClass = selectionClasses(selectionOptions)
  const selectionStyle = selectionAppearance(selectionOptions,modoLectura)
  const studyWord=(verse:number,term:string,anchor:HTMLElement,data?:WordStudyResult)=>{setWordRequest(previous=>previous?.anchor===anchor?null:{verse,term,anchor,data,translationId:anchor.closest('[data-translation]')?.getAttribute('data-translation')??trad,sequence:(previous?.sequence??0)+1})}
  const tabs: Array<[Vista, string, typeof BookOpen]> = [['leer', 'Leer', BookOpen], ['estudio', 'Estudio', Sparkles], ['comparar', 'Comparar', Copy], ['notas', 'Notas', NotebookPen]]
  const favoritosVisibles = versos.filter(v => favoritos.has(v.n))
  const selectClass = esPastoral ? 'border-slate-200 bg-white text-slate-900' : tema.control
  const compareVersionTitle = modoLectura==='oscuro'?'text-violet-200':modoLectura==='sepia'?'text-violet-900':'text-violet-700'
  const compareSecondTitle = modoLectura==='oscuro'?'text-indigo-200':modoLectura==='sepia'?'text-indigo-900':'text-indigo-700'

  return (
    <section className={`${esPastoral ? '' : `min-h-screen ${tema.page}`} ${preferenciasListas ? 'transition-colors' : ''}`}>
      <div className={esPastoral ? '' : `mx-auto max-w-4xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] sm:px-6`}>
        {!esPastoral && <header className="mb-4 flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#C0392B] text-white"><BookOpen className="h-5 w-5" /></span><div><h1 className={`text-xl font-bold ${tema.title}`}>Biblia</h1><p className={`text-xs ${tema.muted}`}>Leer, estudiar y guardar</p></div></div><button type="button" onClick={() => setMostrarFavoritos(v => !v)} aria-label="Favoritos" className={`relative grid h-11 w-11 place-items-center rounded-full border ${tema.circle}`}><Star className={`h-5 w-5 ${favoritos.size ? 'fill-amber-400 text-amber-400' : ''}`} />{favoritos.size > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white">{favoritos.size}</span>}</button></header>}

        <div className={`overflow-hidden rounded-[26px] border shadow-sm ${esPastoral ? 'border-slate-200 bg-white' : tema.panel}`}>
          <div className={`sticky top-0 z-20 border-b p-3 backdrop-blur-xl ${esPastoral ? 'border-slate-200 bg-white/95' : `${tema.divider} ${tema.panel}`}`}>
            <div className="mx-auto grid h-[104px] max-w-2xl grid-cols-2 grid-rows-2 gap-2 text-center sm:h-[48px] sm:grid-cols-4 sm:grid-rows-1">
              <TranslationPicker label="Versión" value={trad} translations={traducciones} onChange={cambiarTrad} className={selectClass} compact />
              <select
                aria-label="Libro de la Biblia"
                disabled={!libros.length}
                value={libro}
                onChange={e => cambiarLibro(e.target.value)}
                className={`h-12 min-w-0 rounded-2xl border px-2 text-center text-xs font-bold ${selectClass}`}>
                {libros.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select
                aria-label="Capítulo"
                disabled={!libroActual}
                value={capitulo}
                onChange={e => setCapitulo(Number(e.target.value))}
                className={`h-12 min-w-0 rounded-2xl border px-2 text-center text-xs font-bold ${selectClass}`}>
                {capitulosDisponibles.map(n => <option key={n} value={n}>Cap. {n}</option>)}
              </select>
              <select aria-label="Versículo" value={versoSel ?? ''} onChange={e => irAVersiculo(Number(e.target.value))} disabled={!versos.length} className={`h-12 min-w-0 rounded-2xl border px-2 text-center text-xs font-bold disabled:opacity-50 ${selectClass}`}><option value="">Versículo</option>{versos.map(v => <option key={v.n} value={v.n}>Vers. {v.n}</option>)}</select>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5">{tabs.map(([id, label, Icon]) => <button key={id} type="button" data-vida-bible-tab={id} onClick={() => setVista(id,true)} aria-pressed={vista===id} className={`flex min-h-10 min-w-0 items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-bold ${vista === id ? 'bg-violet-600 text-white' : esPastoral ? 'bg-slate-100 text-slate-600' : tema.soft}`}><Icon className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{label}</span></button>)}</div>
          </div>

          {mostrarFavoritos && !esPastoral && <section className={`border-b p-4 ${tema.divider}`}><div className="mb-3 flex items-center gap-2"><Star className="h-5 w-5 fill-amber-400 text-amber-400" /><h2 className={`font-bold ${tema.title}`}>Favoritos</h2></div>{favoritosVisibles.length ? <div className="max-h-72 space-y-2 overflow-y-auto">{favoritosVisibles.map(v => <button key={v.n} type="button" onClick={() => { irAVersiculo(v.n); setMostrarFavoritos(false) }} className={`block w-full rounded-xl p-3 text-left text-sm ${tema.soft}`}><strong>{pasaje}:{v.n}</strong><span className="ml-2 opacity-80">{v.t}</span></button>)}</div> : <p className={`text-sm ${tema.muted}`}>No hay favoritos guardados en este capítulo.</p>}</section>}

          {esPastoral && versiculosProyecto.length > 0 && <div className="border-b border-violet-100 bg-violet-50/70 p-4"><div className="flex items-center justify-between"><p className="text-sm font-bold text-violet-950">Versículos del proyecto</p><span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-violet-700">{versiculosProyecto.length}</span></div><div className="mt-3 flex gap-2 overflow-x-auto">{versiculosProyecto.map(v => <article key={v.id} className="min-w-[260px] rounded-2xl border border-violet-100 bg-white p-3"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-violet-700">{v.referencia}</p><p className="mt-1 line-clamp-3 text-xs leading-5 text-slate-600">{v.texto}</p></div>{onEliminarVersiculo && <button type="button" onClick={() => onEliminarVersiculo(v.id)} disabled={eliminandoId === v.id} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600">{eliminandoId === v.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</button>}</div></article>)}</div></div>}

          {<div hidden={vista!=='leer'} inert={vista!=='leer'} className="p-4 sm:p-7">
            <div className="mb-3 flex items-center justify-between gap-3"><button type="button" onClick={() => setCapitulo(capitulosDisponibles[indiceCapitulo - 1] ?? capitulo)} disabled={indiceCapitulo <= 0} className={`grid h-11 w-11 place-items-center rounded-full border disabled:opacity-30 ${esPastoral ? 'border-slate-200' : tema.circle}`}><ChevronLeft className="h-5 w-5" /></button><div className="min-w-0 text-center"><h2 className={`text-2xl font-bold ${esPastoral ? 'text-slate-950' : tema.title}`}>{pasaje}</h2><p className={`mt-1 truncate text-xs ${esPastoral ? 'text-slate-500' : tema.muted}`} title={traduccionActual ? nombreTraduccion(traduccionActual) : ''}>{traduccionActual ? nombreTraduccion(traduccionActual) : ''}</p></div><button type="button" onClick={() => setCapitulo(capitulosDisponibles[indiceCapitulo + 1] ?? capitulo)} disabled={indiceCapitulo < 0 || indiceCapitulo >= capitulosDisponibles.length - 1} className={`grid h-11 w-11 place-items-center rounded-full border disabled:opacity-30 ${esPastoral ? 'border-slate-200' : tema.circle}`}><ChevronRight className="h-5 w-5" /></button></div>
            {(subtituloCapitulo || autoria) && <div className="mx-auto mb-5 max-w-[720px] text-center">
              {subtituloCapitulo && <p className={`text-sm font-bold italic leading-6 ${esPastoral ? 'text-slate-800' : tema.text}`}>{subtituloCapitulo}</p>}
              {autoria && <p className={`mt-1 text-xs leading-5 ${esPastoral ? 'text-slate-500' : tema.muted}`}><span className="font-bold">Autoría:</span> {autoria.attribution}. {autoria.note}</p>}
            </div>}
            <div className="mx-auto mb-5 grid max-w-sm grid-cols-3 gap-2"><button type="button" onClick={() => setMostrarAjustes(value => !value)} aria-expanded={mostrarAjustes} aria-label="Ajustes de la Biblia" title="Ajustes de la Biblia" className={`grid h-12 place-items-center rounded-full border ${mostrarAjustes ? 'border-violet-500 bg-violet-600 text-white' : tema.circle}`}><Settings className="h-5 w-5" /></button><button type="button" onClick={() => setMostrarTamano(v => !v)} className={`grid h-12 place-items-center rounded-full border ${mostrarTamano ? 'border-violet-500 bg-violet-600 text-white' : tema.circle}`}><Type className="h-5 w-5" /></button><button type="button" onClick={() => setModoLectura(actual => actual === 'claro' ? 'sepia' : actual === 'sepia' ? 'oscuro' : 'claro')} className={`grid h-12 place-items-center rounded-full border ${tema.circle}`}>{modoLectura === 'oscuro' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}</button></div>
            {mostrarTamano && <div className={`mx-auto mb-5 flex max-w-[220px] items-center justify-between rounded-full border p-1.5 ${selectClass}`}><button type="button" onClick={() => setTamanoFuente(v => Math.max(15, v - 1))} className="grid h-10 w-10 place-items-center"><Minus className="h-4 w-4" /></button><span className="text-sm font-bold">{tamanoFuente}px</span><button type="button" onClick={() => setTamanoFuente(v => Math.min(28, v + 1))} className="grid h-10 w-10 place-items-center"><Plus className="h-4 w-4" /></button></div>}
            {mostrarAjustes && <section aria-label="Ajustes de la Biblia" className={`mb-4 space-y-3 rounded-2xl p-3 text-sm ${tema.soft}`}>
              <details className="border-b border-current/15 pb-2"><summary className="min-h-11 cursor-pointer py-2 font-bold">Voz y lectura</summary><div className="pt-2"><BibleAudioSettings controlClass={tema.control} compact/></div></details>
              <details className="border-b border-current/15 pb-2">
                <summary className="min-h-11 cursor-pointer py-2 font-bold">Ficha de palabras originales</summary>
                <div className="space-y-3 pt-2">
                  <label className="block font-semibold">
                    Tamaño del texto de la ficha
                    <select value={tamanoFicha} onChange={event => setTamanoFicha(event.target.value as WordCardSize)} className={`mt-1 block min-h-11 w-full max-w-xs rounded-xl border px-3 text-base ${tema.control}`}>
                      {Object.entries(WORD_CARD_SIZES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                  <BibleWordCardPreview mode={modoLectura} size={tamanoFicha} />
                </div>
              </details>
              <details className="border-b border-current/15 pb-2"><summary className="min-h-11 cursor-pointer py-2 font-bold">Selección de versículos</summary><div className="space-y-3 pt-2">
              <p className="text-xs opacity-80">Elige cómo se añaden los versículos al tocar sus números o activar el selector flotante.</p>
              <div className="flex flex-wrap gap-2">{[true,false].map(multiple=><button type="button" key={String(multiple)} aria-pressed={selectionOptions.multiple===multiple} onClick={()=>changeSelectionMode(multiple)} className={`min-h-11 rounded-xl border px-3 ${selectionOptions.multiple===multiple?'border-violet-500 bg-violet-500/20 font-bold':'border-current/20'}`}>{selectionOptions.multiple===multiple?'✓ ':''}{multiple?'Acumular varios':'Uno por capítulo'}</button>)}</div>
              <p role="status" className="text-xs">{selectionOptions.multiple?'Cada toque añade o quita un versículo.':'Elegir otro versículo reemplaza la selección de ese capítulo. Los otros capítulos se conservan.'}</p>
              <details><summary className="min-h-11 cursor-pointer py-2 font-semibold">Estilo y color de selección</summary><div className="space-y-3">
              <label className="block">Resaltado<select aria-label="Estilo de selección" value={selectionOptions.style} onChange={event=>setSelectionOptions(previous=>({...previous,style:event.target.value as typeof selectionOptions.style,intensity:event.target.value==='inverso'?100:15}))} className={`ml-2 h-11 rounded-xl border px-3 ${tema.control}`}><option value="fondo">Fondo suave</option><option value="borde">Contorno</option><option value="subrayado">Subrayado</option><option value="inverso">Fondo oscuro y texto blanco</option></select></label>
              <label className="block">Color<select aria-label="Color de selección" value={selectionOptions.color} onChange={event=>setSelectionOptions(previous=>({...previous,color:event.target.value as typeof selectionOptions.color}))} className={`ml-2 h-11 rounded-xl border px-3 ${tema.control}`}><option value="violeta">Violeta</option><option value="azul">Azul</option><option value="dorado">Dorado</option><option value="verde">Verde</option><option value="rosa">Rosa</option><option value="turquesa">Turquesa</option><option value="naranja">Naranja</option><option value="rojo">Rojo</option></select></label>
              <label className="block">Intensidad del resaltado · {selectionOptions.intensity??15}%<input aria-label="Intensidad del resaltado" type="range" min={selectionOptions.style==='inverso'?85:5} max="100" step="5" value={selectionOptions.intensity??15} onChange={event=>setSelectionOptions(previous=>({...previous,intensity:Number(event.target.value)}))} className="mt-2 w-full" /></label>
              <p aria-label="Vista previa del resaltado" className={`rounded-xl px-3 py-2 ${selectionClass}`} style={selectionStyle}>El Señor es mi pastor</p>
              </div></details>
              <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={inlineWords} onChange={event=>setInlineWords(event.target.checked)} />Accesos de estudio en las palabras</label>
              </div></details>
              <details><summary className="min-h-11 cursor-pointer py-2 font-bold">Marcador permanente</summary><section aria-label="Opciones del plumón" className="space-y-3 pt-2"><details><summary className="min-h-11 cursor-pointer py-2 font-semibold">Color y tipo de trazo</summary><div className="space-y-3">
                <label className="block">Color del plumón<select aria-label="Color del plumón" value={penOptions.customColor?'custom':penOptions.color} onChange={event=>setPenOptions(previous=>({...previous,color:event.target.value as MarkerPreferences['color'],customColor:undefined}))} className={`mt-1 h-11 w-full rounded-xl border px-3 ${tema.control}`}>{penOptions.customColor&&<option value="custom" disabled>Personalizado</option>}{(['dorado','verde','azul','violeta','rosa','turquesa','naranja','rojo'] as const).map(color=><option key={color} value={color}>{color[0].toUpperCase()+color.slice(1)}</option>)}</select></label>
                <label className="flex min-h-11 items-center justify-between gap-3">Color personalizado<input aria-label="Color personalizado del plumón" type="color" value={markerHex(penOptions)} onChange={event=>setPenOptions(previous=>({...previous,customColor:event.target.value}))} className="h-11 w-14 cursor-pointer rounded-lg bg-transparent"/></label>
                <label className="block">Tipo de marca<select aria-label="Tipo de marca del plumón" value={penOptions.style??'resaltado'} onChange={event=>setPenOptions(previous=>({...previous,style:event.target.value as 'resaltado'|'subrayado'}))} className={`mt-1 h-11 w-full rounded-xl border px-3 ${tema.control}`}><option value="resaltado">Resaltado</option><option value="subrayado">Subrayado</option></select></label>
                </div></details><details><summary className="min-h-11 cursor-pointer py-2 font-semibold">Grosor y opacidad</summary><div className="space-y-3">
                <label className="block">Grosor · {penOptions.thickness}px<input aria-label="Grosor del plumón" type="range" min="4" max="32" step="2" value={penOptions.thickness} onChange={event=>setPenOptions(previous=>({...previous,thickness:Number(event.target.value)}))} className="mt-2 w-full"/></label>
                <label className="block">Opacidad · {penOptions.opacity}%<input aria-label="Opacidad del plumón" type="range" min="5" max="60" step="5" value={penOptions.opacity} onChange={event=>setPenOptions(previous=>({...previous,opacity:Number(event.target.value)}))} className="mt-2 w-full"/></label>
                </div></details>
                <p><mark aria-label="Vista previa del plumón" style={markerAppearance(penOptions)}>El Señor es mi pastor</mark></p>
                <BibleMarkerRestyle userId={userId} pen={penOptions} controlClass={tema.control}/>
              </section></details>
            </section>}
            {mostrarAccionesSeleccion && seleccion.size > 0 && <div className={`mb-2 flex flex-wrap items-center justify-between gap-x-3 text-xs ${tema.muted}`}><button type="button" className="min-h-11 text-left" onClick={()=>changeSelectionMode(!selectionOptions.multiple)}>{seleccion.size} seleccionado{seleccion.size===1?'':'s'} · {selectionOptions.multiple?'Añadir versículos':'Activar selección múltiple'}</button><button type="button" className="min-h-11 font-semibold" onClick={()=>{if(versoSel)tocarVersiculo(versoSel)}}>Quitar versículo {versoSel}</button><button type="button" className="min-h-11 font-semibold" onClick={()=>esPastoral?(setSeleccion(new Set()),setVersoSel(null),setComparandoVerso(null)):clearWorking()}>Limpiar selección</button></div>}
            {cargando && <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div>}
            {error && <div role="alert" className="py-6 text-center">
              <span className="text-sm font-semibold text-rose-600">{error}</span>
              <button type="button" onClick={reintentarLectura} className="mx-auto mt-2 block min-h-11 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white">Intentar de nuevo</button>
            </div>}
            {!cargando && !error && <article className={`mx-auto max-w-[720px] ${esPastoral ? 'text-slate-800' : tema.text}`} style={{ fontSize: tamanoFuente, lineHeight: 1.95, touchAction:interaction==='marcador'?'none':undefined,userSelect:interaction==='marcador'?'none':undefined,WebkitUserSelect:interaction==='marcador'?'none':undefined }}>{versos.map(v => {
              const referencia = `${pasaje}:${v.n}`
              const seleccionado = versoSel === v.n
              const marcado = seleccion.has(v.n)
              const favoritoGrupo = workingItems.length?workingItems.every(item=>isFavorite(item)):favoritos.has(v.n)
              return <div id={`versiculo-${v.n}`} key={v.n} className="relative scroll-mt-48"><p dir={edicionOriginal?.direction} lang={edicionOriginal?.lang} hidden={marcado && comparandoVerso !== null && !esPastoral} data-vida-verse-text={v.t} data-vida-marker-verse={v.n} data-translation={trad} data-marker-text={v.t} style={marcado?selectionStyle:undefined} role={interaction==='seleccionar'?'button':undefined} tabIndex={interaction==='seleccionar'?0:undefined} aria-pressed={marcado} aria-current={seleccionado?'true':undefined} onKeyDown={event => { if (interaction==='seleccionar'&&(event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); tocarVersiculo(v.n) } }} onClick={() => {if(interaction==='seleccionar')tocarVersiculo(v.n)}} className={`${interaction==='seleccionar'?'cursor-pointer':interaction==='marcador'?'[-webkit-touch-callout:none]':''} rounded-xl px-2 py-1.5 ${marcado ? selectionClass : ''}`}><sup role="button" tabIndex={0} aria-label={`Seleccionar versículo ${v.n}`} onClick={event=>{event.stopPropagation();tocarVersiculo(v.n)}} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();tocarVersiculo(v.n)}}} className="mr-1.5 cursor-pointer text-[11px] font-black text-[#C0392B]">{v.n}</sup><BibleStudyWordsText text={v.t} enabled={!edicionOriginal && inlineWords && !esPastoral && interaction==='leer'} reference={`${libro} ${capitulo}:${v.n}`} translation={trad} verse={v.n} marks={highlights.filter(mark=>mark.book===libro&&mark.chapter===capitulo)} mode={modoLectura} marking={interaction==='marcador'} onWord={(term,anchor,data)=>studyWord(v.n,term,anchor,data)} />{!esPastoral&&favoritos.has(v.n)&&<Star aria-label="Versículo favorito" data-vida-favorite-verse={v.n} className="ml-1 inline h-3.5 w-3.5 fill-amber-400 text-amber-400"/>}</p>{marcado && comparandoVerso !== null && !esPastoral && <div ref={comparisonRef(`text:${v.n}`)} id={`compare-verse-${v.n}`} />}{v.n===menuVerse && <div data-vida-selection-text={textosSeleccionados.length > 1 ? contenidoSeleccion : v.t} data-vida-selection-reference={textosSeleccionados.length > 1 ? referenciaSeleccion : referencia} className="mb-3 mt-1 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-2 text-slate-800 shadow-lg sm:grid-cols-4">{esPastoral ? <button type="button" onClick={() => agregarAlProyecto(v)} disabled={isPending} className={addToProjectClass}>Agregar al proyecto</button> : <button type="button" title="Agregar o quitar de favoritos la selección completa" style={{touchAction:'none',WebkitTouchCallout:'none',userSelect:'none',WebkitUserSelect:'none'}} onPointerDown={event=>{if(event.isPrimary&&event.button===0)event.preventDefault()}} onContextMenu={event=>event.preventDefault()} onClick={event=>void marcarFavorito(v,event.currentTarget)} data-vida-favorite-owner="react" aria-label={favoritoGrupo ? 'Quitar' : 'Guardar'} aria-pressed={favoritoGrupo} className="min-h-11 rounded-xl bg-amber-50 text-xs font-bold text-amber-700">{favoritoGrupo ? 'Quitar' : 'Guardar'}</button>}<button type="button" onClick={() => leyendo ? detenerAudio() : hablar(v.n)} aria-label={leyendo ? 'Detener' : 'Escuchar'} aria-pressed={leyendo} className="min-h-11 rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700">{leyendo ? 'Detener' : 'Escuchar'}</button><button type="button" onClick={() => compartirVersiculo(textosSeleccionados.length > 1 ? referenciaSeleccion : referencia, textosSeleccionados.length > 1 ? contenidoSeleccion : v.t)} className="min-h-11 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"><Share2 className="mr-1 inline h-3.5 w-3.5" />Compartir</button>{!esPastoral && <button type="button" aria-label="Comparar versículo" aria-expanded={comparandoVerso !== null} onClick={() => setComparandoVerso(value => value !== null ? null : v.n)} className="min-h-11 rounded-xl text-xs font-bold"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14M4 10h5m-2-2 2 2-2 2m8 2h5m-2-2-2 2 2 2" /></svg></button>}{!esPastoral&&<button type="button" data-vida-note-action="true" aria-label="Crear nota de este versículo" disabled={sendingNote} onClick={()=>void sendNoteGroup(noteSelection)} className="min-h-11 rounded-xl text-xs font-bold"><NotebookPen className="h-5 w-5"/></button>}{!esPastoral && !edicionOriginal && <button type="button" data-vida-study-action="react" onClick={()=>openStudy(studyChoices.find(choice=>choice.scope==='selection')?.target??studyChoices.find(choice=>choice.scope==='verse')?.target??null)} className={studyLinkClass}>Estudiar</button>}</div>}{v.n===menuVerse && !esPastoral && comparandoVerso !== null && <div ref={comparisonRef(`controls:${v.n}`)} />}</div> })}</article>}
            {!esPastoral && !cargando && comparandoVerso !== null && textosSeleccionados.length>0 && traduccionActual && <BibleVerseCompare key={`${trad}:${libro}:${capitulo}`} reference={referenciaSeleccion} textContainers={Object.fromEntries(textosSeleccionados.flatMap(verse=>comparisonSlots[`text:${verse.n}`]?[[verse.n,comparisonSlots[`text:${verse.n}`]]]:[]))} controlsContainer={menuVerse?comparisonSlots[`controls:${menuVerse}`]??null:null} selectionClass={selectionClass} selectionStyle={selectionStyle} selecting={interaction==='seleccionar'} marking={interaction==='marcador'} marks={highlights.filter(mark=>mark.book===libro&&mark.chapter===capitulo)} inlineWords={inlineWords && interaction==='leer'} onWord={studyWord} selectedVerses={textosSeleccionados} activeVerse={versoSel} onToggleVerse={tocarVersiculo} book={libro} chapter={capitulo} current={traduccionActual} translations={traducciones} mode={modoLectura} onClose={()=>setComparandoVerso(null)} />}
          </div>}

          {!esPastoral&&<div hidden={vista!=='leer'} inert={vista!=='leer'}><BibleReaderTools active={vista==='leer'} key={userId??'anonymous'} userId={userId} book={libro} bookName={libroActual?.name??libro} chapter={capitulo} mode={interaction} onMode={cambiarInteraccion} theme={modoLectura} settings={selectionOptions} pen={penOptions} reading={leyendo} onAudio={items=>leyendo?detenerAudio():hablar(undefined,items??(workingItems.length?workingItems:undefined))} selected={workingItems} onRemoveSelected={removeWorking} onClearSelected={clearWorking} onVisitSelected={visitWorking} onSendNote={sendNoteGroup} onMarks={setHighlights} palette={`${tema.control}`} /></div>}
          {!esPastoral && wordVerse && <BibleVerseWords active={vista==='leer'} key={`${trad}:${libro}:${capitulo}:${wordVerse}:${wordRequest?.sequence}`} reference={`${pasaje}:${wordVerse}`} translation={wordTranslation??{id:trad,name:trad}} mode={modoLectura} size={tamanoFicha} request={wordRequest} onClose={()=>setWordRequest(null)} onNavigate={ref=>{setWordRequest(null);abrirConcordancia(ref)}} />}
          {visited.estudio && <div hidden={vista!=='estudio'} inert={vista!=='estudio'}>
            {edicionOriginal&&<p className="p-5 text-center text-sm">El estudio del pasaje requiere una correspondencia con esta edición del texto original.</p>}
            <div hidden={Boolean(edicionOriginal)} inert={Boolean(edicionOriginal)}><BibleEmbeddedStudy
            ownerId={userId}
            initialTarget={studyEntry?.target??null}
            commandRevision={studyEntry?.revision??0}
            choices={studyChoices}
            translationId={trad}
            translationName={traduccionActual?.name??trad}
            mode={esPastoral?'claro':modoLectura}
            onReference={ref=>{setVista('leer');abrirConcordancia(ref)}}
          /></div></div>}

          {visited.comparar && <div hidden={vista!=='comparar'} inert={vista!=='comparar'} className="p-5 sm:p-7">
            <section className={`mb-4 rounded-2xl border p-3 ${selectClass}`}>
              <p className="mb-2 text-center text-xs font-semibold">Modo de comparación</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setModoComparacion('dos')} className={`min-h-11 rounded-full px-3 text-xs font-bold ${modoComparacion === 'dos' ? 'bg-violet-600 text-white' : tema.soft}`}>Dos Biblias</button>
                <button type="button" onClick={() => setModoComparacion('todas')} className={`min-h-11 rounded-full px-3 text-xs font-bold ${modoComparacion === 'todas' ? 'bg-violet-600 text-white' : tema.soft}`}>Todas las versiones</button>
              </div>
            </section>

            {modoComparacion === 'dos' ? <>
              <section className={`mb-4 rounded-2xl border p-3 ${selectClass}`}><div className="grid grid-cols-2 gap-2"><TranslationPicker label="Biblia 1" value={trad} translations={traducciones} onChange={cambiarTrad} className={selectClass} /><TranslationPicker label="Biblia 2" value={tradComparada} translations={traducciones.filter(t => t.id !== trad)} onChange={setTradComparada} className={selectClass} /></div></section>
              {!canCompareVerseNumbers(trad, tradComparada, libro, capitulo) ? <p className="text-sm">{comparisonNotice(trad, tradComparada, libro, capitulo)}</p> : cargandoComparacion ? <div className="grid place-items-center py-14"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div> : <div className="space-y-3">{versos.map(v => { const otro = versosComparados.find(x => x.n === v.n); return <article key={v.n} className={`grid gap-3 rounded-2xl border p-3 sm:grid-cols-2 ${selectClass}`}><div className="rounded-xl bg-violet-500/10 p-4"><p className={`text-xs font-extrabold ${compareVersionTitle}`}>{etiquetaTraduccion(traduccionActual)}</p><p className="mt-2 text-sm leading-6"><sup className="mr-1 font-bold text-[#C0392B]">{v.n}</sup>{v.t}</p></div><div className="rounded-xl bg-indigo-500/10 p-4"><p className={`text-xs font-extrabold ${compareSecondTitle}`}>{etiquetaTraduccion(traduccionComparada)}</p><p className="mt-2 text-sm leading-6"><sup className="mr-1 font-bold text-[#C0392B]">{v.n}</sup>{otro?.t || 'No disponible'}</p></div></article> })}</div>}
            </> : <>
              <section className={`mb-4 rounded-2xl border p-3 text-center ${selectClass}`}>
                <p className="text-sm font-bold">Todas las versiones · {pasaje}:{numeroComparacion}</p>
                <p className="mt-1 text-xs opacity-65">El mismo versículo en todas las traducciones disponibles.</p>
                <label className="mt-4 block"><span className="mb-1 block text-[11px] font-black uppercase tracking-wide opacity-65">Versículo</span><select aria-label="Versículo para comparar en todas las versiones" value={numeroComparacion} onChange={e => irAVersiculo(Number(e.target.value))} className={`h-12 w-full rounded-2xl border px-3 text-center text-sm font-bold ${selectClass}`}>{versos.map(v => <option key={v.n} value={v.n}>Versículo {v.n}</option>)}</select></label>
              </section>
              {cargandoTodas ? <div className="grid place-items-center py-14"><Loader2 className="h-6 w-6 animate-spin text-violet-500" /></div> : <div ref={comparisonListRef} onScroll={event=>{compareScroll.current=event.currentTarget.scrollTop;if(!esPastoral&&userId)writeWorkspace(userId,'ui',{vista,visited,positions:tabPositions.current,compareScroll:compareScroll.current,tradComparada,modoComparacion} satisfies WorkspaceUi)}} className="max-h-[62vh] space-y-3 overflow-y-auto overscroll-contain pr-1">{resultadosTodas.map(resultado => <article key={resultado.traduccion.id} className={`rounded-2xl border p-4 ${selectClass}`}><p className={`text-xs font-extrabold ${compareVersionTitle}`}>{nombreTraduccion(resultado.traduccion)}</p><p dir={resultado.disponible ? originalBibleEdition(resultado.traduccion.id)?.direction : undefined} className={`mt-2 text-sm leading-6 ${resultado.disponible ? '' : 'opacity-55'}`}><sup className="mr-1.5 font-black text-[#C0392B]">{numeroComparacion}</sup>{resultado.texto}</p></article>)}</div>}
            </>}
          </div>}

          {visited.notas && !esPastoral && <div hidden={vista!=='notas'} inert={vista!=='notas'}><BibleNotesWorkspace modo={modoLectura} userId={userId} embedded /></div>}
        </div>
      </div>
    </section>
  )
}
