// Componentes reales con corpus de prueba; nunca usa cuentas ni guarda datos remotos.
const {html}=require('./biblia-seleccion-continuidad.cjs'),assert=require('node:assert/strict');
(async()=>{const {chromium}=require(process.env.VIDA_PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.VIDA_CHROMIUM_PATH,headless:true,args:['--no-sandbox']});try{for(const width of [320,390,820])for(const theme of ['claro','sepia','oscuro']){
 const page=await browser.newPage({viewport:{width,height:950}}),errors=[];page.on('pageerror',error=>errors.push(error.message));await page.route('https://vida.test/**',route=>route.fulfill({contentType:'text/html',body:html(theme)}));await page.goto('https://vida.test/biblia');await page.locator('#versiculo-2 > p').waitFor();await page.locator('#versiculo-2 > p > sup').click();
 const original=await page.evaluate(()=>({url:location.href,book:document.querySelector('select[aria-label="Libro de la Biblia"]').value,selected:document.querySelector('#versiculo-2 > p').getAttribute('aria-pressed')}));
 await page.getByRole('button',{name:'Estudiar palabra: Segundo',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Estudio de palabra: Segundo',exact:true});const toggle=dialog.getByText('Ver concordancias de esta palabra',{exact:true});
 const details=dialog.getByText('Otros sentidos y detalles',{exact:true});
 const credits=dialog.getByText('Fuente aprobada fixture · Atribución',{exact:true});
 await credits.waitFor({state:'attached'});
 assert.equal(await credits.isVisible(),false,'La atribución debe quedar plegada al abrir la ficha');
 await details.click();
 await credits.waitFor({state:'visible'});
 assert.equal(await page.evaluate(()=>window.refCalls),0,'Abrir los detalles no debe cargar concordancias');
 await details.click();
 if(width===820&&theme==='claro'){
  // Registra cada transición real, incluso si termina antes del siguiente paso de Playwright.
  await dialog.evaluate(el=>{const animate=el.animate.bind(el);window.wordMotions=[];el.animate=(frames,options)=>{window.wordMotions.push({frames,options});return animate(frames,options)}});
  const compact=await dialog.evaluate(el=>el.offsetWidth);
  await toggle.click();await dialog.getByRole('button',{name:'Mateo 3:13',exact:true}).waitFor();
  assert.ok(await dialog.evaluate(el=>el.offsetWidth)>compact,'La ficha no amplió su tamaño');
  assert.ok(await page.evaluate(()=>window.wordMotions.some(({frames,options})=>frames[0].transform!==frames[1].transform&&options.duration===280)),'La ampliación saltó sin animación');
  await page.setViewportSize({width:390,height:640});
  await page.waitForFunction(()=>{const el=document.querySelector('[role="dialog"]');if(!el||el.getAnimations().some(a=>a.playState==='running'))return false;const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+.5&&r.top>=0&&r.bottom<=innerHeight+.5});
  await page.emulateMedia({reducedMotion:'reduce'});
  await toggle.evaluate(el=>el.parentElement.open=false);
  await dialog.getByRole('button',{name:'Mateo 3:13',exact:true}).waitFor({state:'detached'});
  await page.evaluate(()=>window.wordMotions.length=0);
  await toggle.evaluate(el=>el.parentElement.open=true);
  await dialog.getByRole('button',{name:'Mateo 3:13',exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>window.wordMotions.length),0,'No respetó movimiento reducido');
  console.log('iPad: transición de caja, reacomodo al girar y movimiento reducido OK');
 }else await toggle.click();
 await dialog.getByRole('button',{name:'Mateo 3:13',exact:true}).waitFor();
 await page.waitForFunction(()=>{
  const summary=[...document.querySelectorAll('[role="dialog"] summary')].find(node=>node.textContent==='Ver concordancias de esta palabra');
  if(!summary)return false;
  const heading=summary.getBoundingClientRect(),panel=summary.closest('[role="dialog"]').getBoundingClientRect();
  return heading.top>=panel.top-1&&heading.bottom<=panel.bottom+1;
 });
 await dialog.getByRole('button',{name:'Mateo 3:13',exact:true}).click();const passage=dialog.getByRole('region',{name:'Pasaje de concordancia'});await passage.getByText('Texto bíblico de prueba',{exact:true}).waitFor();assert.equal(await passage.getByRole('button',{name:'Concordancia anterior'}).isDisabled(),true);
 assert.equal(await credits.isVisible(),false,'Abrir concordancias no debe desplegar las fuentes');
 await passage.getByRole('button',{name:'Concordancia siguiente'}).click();await passage.getByText('Segundo versículo de prueba',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>window.versionReads.filter(url=>url.includes('/MAT/3.json')).length),1,'No reutiliza el capítulo consultado');
 await page.evaluate(()=>{const fetch=window.fetch;window.failConcordance=true;window.fetch=async(...args)=>{if(window.failConcordance&&String(args[0]).includes('/MAT/4.json'))throw Error('fixture');return fetch(...args)}});await passage.getByRole('button',{name:'Concordancia siguiente'}).click();await passage.getByText('No se pudo cargar este pasaje.',{exact:true}).waitFor();await page.evaluate(()=>window.failConcordance=false);await passage.getByRole('button',{name:'Reintentar pasaje',exact:true}).click();await passage.getByText('Texto bíblico de prueba',{exact:true}).waitFor();assert.equal(await passage.getByRole('button',{name:'Concordancia siguiente'}).isDisabled(),true);
 await passage.getByRole('button',{name:'Concordancia anterior'}).click();await passage.getByText('Segundo versículo de prueba',{exact:true}).waitFor();await passage.getByRole('button',{name:'← Volver a las concordancias',exact:true}).click();await dialog.getByRole('button',{name:'Mateo 3:13',exact:true}).waitFor();await dialog.getByRole('button',{name:/Volver a mi lectura/}).click();await dialog.waitFor({state:'detached'});
 if(width===390&&theme==='oscuro'){
  await page.evaluate(()=>{require('@/app/actions/biblia-palabras').buscarUsosDePalabra=async()=>({status:'ready',references:[]})});
  await page.getByRole('button',{name:'Estudiar palabra: Segundo',exact:true}).click();
  await toggle.click();
  await toggle.waitFor({state:'detached'});
  await dialog.getByText('Traducción del léxico: segundo',{exact:true}).waitFor();
  assert.doesNotMatch(await dialog.textContent(),/No hay referencias/);
  await dialog.getByRole('button',{name:'Cerrar estudio de palabra'}).click();
 }
 assert.deepEqual(await page.evaluate(()=>({url:location.href,book:document.querySelector('select[aria-label="Libro de la Biblia"]').value,selected:document.querySelector('#versiculo-2 > p').getAttribute('aria-pressed')})),original);assert.deepEqual(errors,[]);console.log(`${width} ${theme}: concordancias internas, anterior/siguiente, caché, reintento y retorno sin perder lectura OK`);await page.close();
}}finally{await browser.close()}})().catch(error=>{console.error(error);process.exitCode=1});
