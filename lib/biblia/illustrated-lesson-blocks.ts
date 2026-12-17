import type {TheologicalLesson} from './theological-guide'
import type {PlanContentBlock} from './plan-content-blocks'
import {lessonToBlocks} from './lesson-to-blocks'
const art:Record<string,number>={'La Necesidad de Nacer de Nuevo — Ver vs. Entrar al Reino':8,'De una relación distante a una familia':9,'El conflicto detrás de la desconfianza':10,'El Entrenamiento del Alma y la Metáfora del Semáforo':11}
export function illustratedLessonBlocks(lesson:TheologicalLesson,planId:string):PlanContentBlock[]{
 const blocks=lessonToBlocks(lesson,planId),figure=art[lesson.title]
 return figure===undefined?blocks:[{kind:'image',value:'vida-figure:'+figure},...blocks]
}
