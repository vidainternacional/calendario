// Prueba de navegación del lector real con servicios ficticios; no usa cuentas reales.
const assert=require('node:assert/strict')
const {html}=require('./biblia-seleccion-continuidad.cjs')
const {chromium}=require(process.env.VIDA_PLAYWRIGHT_MODULE||'playwright')
async function run(){
 const browser=await chromium.launch({executablePath:process.env.VIDA_CHROMIUM_PATH,headless:true,args:['--no-sandbox']})
 try{
  for(const mode of ['claro','oscuro','sepia']){
   const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
   await page.route('https://vida.test/**',route=>route.fulfill({contentType:'text/html',body:html(mode)}))
   await page.goto('https://vida.test/biblia')
   await page.locator('#versiculo-1 > p').waitFor()
   await page.evaluate(()=>{window.studyScrollCalls=[];const original=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(...args){window.studyScrollCalls.push(this.id);return original.apply(this,args)};const scroll=window.scrollTo;window.scrollTo=function(...args){window.studyScrollCalls.push('window');return scroll.apply(this,args)}})
   await page.locator('[data-vida-bible-tab="estudio"]').click()
   await page.getByRole('textbox',{name:'Buscar en estudio bíblico'}).waitFor()
   assert.equal(new URL(page.url()).pathname,'/biblia')
   assert.deepEqual(await page.evaluate(()=>window.studyCalls),[])
   assert.deepEqual(await page.evaluate(()=>window.studyScrollCalls),[])
   assert.equal(await page.locator('#biblia-estudio-integrado h2').evaluate(el=>getComputedStyle(el).textAlign),'center')
   assert.equal(await page.getByRole('button',{name:'Volver a leer'}).count(),0)
   await page.locator('[data-vida-bible-tab="leer"]').click()
   await page.locator('#versiculo-2 > p > sup').click()
   await page.evaluate(()=>window.studyScrollCalls=[])
   await page.locator('[data-vida-study-action="react"]').click()
   await page.getByText('Contexto histórico y judío',{exact:true}).waitFor()
   assert.equal(new URL(page.url()).pathname,'/biblia')
   assert.deepEqual(await page.evaluate(()=>window.studyCalls.map(x=>x.query)),['JHN 1:2'])
   assert.deepEqual(await page.evaluate(()=>window.studyScrollCalls),[])
   await page.locator('[data-vida-bible-tab="estudio"]').click()
   assert.equal(await page.getByRole('textbox',{name:'Buscar en estudio bíblico'}).inputValue(),'')
   assert.equal(new URL(page.url()).pathname,'/biblia')
   assert.equal(await page.evaluate(()=>window.studyCalls.length),1)
   await page.close()
  }
  console.log('Estudio integrado: entrada manual, versículo y reinicio sin navegar · tres temas OK')
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exit(1)})
