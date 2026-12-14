export const BOOK_SOURCE={title:'El misterioso plan de Dios',author:'Samuel Cisterna',year:2025,isbn:'9798284855508',totalPages:154} as const
const ranges:Record<string,number[][]>={"vida-misterio-1":[[1,20],[21,25],[26,30],[31,34],[35,36],[37,38],[39,41],[42,48],[49,53],[54,56],[57,62],[63,70],[71,74],[75,78]],"vida-misterio-2":[[79,81],[82,83],[84,87],[88,89],[90,92],[93,96],[97,98],[99,105],[106,109],[110,112],[113,117],[118,122]],"vida-misterio-3":[[123,126],[127,129],[130,130],[131,135],[136,139],[140,140],[141,142],[143,144],[145,148],[149,154]]}
export function bookReadingPages(planId:string,day:number){const range=ranges[planId]?.[day-1];return range?{from:range[0],to:range[1],...BOOK_SOURCE}:null}

export function hasSeriesBook(planId:string){return Object.hasOwn(ranges,planId)}
export const SERIES_BOOK_PLAN_IDS=['vida-misterio-1','vida-misterio-2','vida-misterio-3'] as const
