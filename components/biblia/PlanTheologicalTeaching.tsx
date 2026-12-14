'use client'
import {Fragment,useCallback,useState} from 'react'
import {useRouter} from 'next/navigation'
import BibleVerseWords from '@/components/biblia/BibleVerseWords'
import MysteryBookReading from '@/components/biblia/MysteryBookReading'
import PlanBlocksReader from '@/components/biblia/PlanBlocksReader'
import {illustratedLessonBlocks} from '@/lib/biblia/illustrated-lesson-blocks'
import {usePlanReadingPreferences} from '@/components/biblia/PlanReadingSettings'
import type {MysteryEpisode} from '@/lib/biblia/mystery-book-episodes'
import type {TheologicalLesson} from '@/lib/biblia/theological-guide'
const terms:Record<string,{lemma:string;language:'hebrew'|'greek';reference:string}>={
 tselem:{lemma:'צֶלֶם',language:'hebrew',reference:'Génesis 1:27'},
 tzelem:{lemma:'צֶלֶם',language:'hebrew',reference:'Génesis 1:27'},
 demut:{lemma:'דְּמוּת',language:'hebrew',reference:'Génesis 1:26'},
 hamartia:{lemma:'ἁμαρτία',language:'greek',reference:'Romanos 6:23'},
 baptizo:{lemma:'βαπτίζω',language:'greek',reference:'Mateo 3:13'},
 kairos:{lemma:'καιρός',language:'greek',reference:'Hechos 1:7'},
 cronos:{lemma:'χρόνος',language:'greek',reference:'Hechos 1:7'},
 abba:{lemma:'ἀββᾶ',language:'greek',reference:'Romanos 8:15'}
}
type Request={term:string;sequence:number;anchor:HTMLElement;lookupLemma:string;lookupLanguage:'hebrew'|'greek';reference:string}
export default function PlanTheologicalTeaching({lesson,episode,userId,planId,defaultTranslationId}:{lesson:TheologicalLesson;episode?:MysteryEpisode|null;userId?:string;planId?:string;defaultTranslationId?:string}){
 const router=useRouter(),[request,setRequest]=useState<Request|null>(null)
 const {prefs}=usePlanReadingPreferences(userId??'')
 const close=useCallback(()=>setRequest(null),[])
 const render=(value:string)=>value.split(/\b(tselem|tzelem|demut|hamartia|baptizo|kairos|cronos|abba)\b/gi).map((part,i)=>{
   const word=terms[part.toLowerCase()]
   return word?<button type="button" key={i} aria-label={'Estudiar '+part} className="inline rounded-sm font-semibold text-[#A93226] underline decoration-dotted underline-offset-4" onClick={e=>{const anchor=e.currentTarget;setRequest(previous=>({term:part,sequence:(previous?.sequence??0)+1,anchor,lookupLemma:word.lemma,lookupLanguage:word.language,reference:word.reference}))}}>{part}</button>:<Fragment key={i}>{part}</Fragment>
 })
 return <>{episode&&userId?<MysteryBookReading episode={episode} userId={userId} defaultTranslationId={defaultTranslationId} renderWords={render}/>:userId&&planId?<PlanBlocksReader blocks={illustratedLessonBlocks(lesson,planId)} userId={userId} planId={planId} defaultTranslationId={defaultTranslationId} renderWords={render}/>:<section className="space-y-6 border-b border-slate-100 py-5" aria-label="Enseñanza teológica">
  <div><h2 className="text-center font-serif text-2xl font-bold leading-tight text-slate-950">Exposición Teológica y Exegética</h2><div className="mt-4 space-y-4 text-[16px] leading-[1.85] text-slate-800">{lesson.exposition.split(/\n\s*\n/).map((p,i)=><p key={i}>{render(p)}</p>)}</div></div>
  <div className="border-t border-slate-200 pt-5"><h2 className="font-serif text-xl font-bold leading-tight text-slate-950">¿Por qué hacemos lo que hacemos en el discipulado?</h2><p className="mt-3 text-[16px] leading-[1.85] text-slate-800">{render(lesson.discipleship)}</p></div>
  <div className="rounded-2xl border border-[#e3d9c6] bg-[#f8f5ef] p-4"><p className="text-xs font-extrabold text-[#8c6c39]">Desafío Discipular</p><p className="mt-2 text-[16px] leading-7 text-slate-800">{render(lesson.challenge)}</p></div>
 </section>}
  {request&&<BibleVerseWords key={request.reference+':'+request.sequence+':'+request.term} reference={request.reference} request={request} size="normal" mode={prefs.theme} onClose={close} onNavigate={ref=>{close();router.push('/biblia?book='+encodeURIComponent(ref.bookCode)+'&chapter='+ref.chapter+'&verse='+ref.verse)}}/>}
 </>
}
