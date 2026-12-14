export function formatReminderHour(hour:number,format:'12'|'24'){
  return format==='24'?`${String(hour).padStart(2,'0')}:00`:`${hour%12||12}:00 ${hour<12?'AM':'PM'}`
}
