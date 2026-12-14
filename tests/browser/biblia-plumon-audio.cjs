// Componentes reales; corpus, sesión, sincronización y voz controlados, sin datos personales.
const {html,expandSettings}=require('./biblia-seleccion-continuidad.cjs');
const assert=require('node:assert/strict');
async function activeMarks(page){return page.evaluate(()=>window.markNotes?.flatMap(note=>note.contexto?.vidaBibleMarkerStore?.marks??[]).filter(mark=>mark.active!==false)??[])}
async function penOn(page){await page.getByRole('button',{name:'Marcador bíblico',exact:true}).click()}
async function play(page){await page.getByRole('button',{name:'Escuchar selección o texto visible',exact:true}).click();await page.getByRole('button',{name:'Detener lectura',exact:true}).waitFor()}
async function stop(page){await page.getByRole('button',{name:'Detener lectura',exact:true}).click()}
async function noSuccessToasts(page){assert.equal(await page.evaluate(()=>window.toastCalls?.length??0),0,'Apareció una burbuja de éxito redundante')}
async function run(){
 const {chromium}=require(process.env.VIDA_PLAYWRIGHT_MODULE||'playwright');
 const browser=await chromium.launch({executablePath:process.env.VIDA_CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
 try{
 for(const width of (process.env.VIDA_TEST_WIDTHS?process.env.VIDA_TEST_WIDTHS.split(',').map(Number):[320,390,820]))for(const mode of ['claro','sepia','oscuro']){
  const context=await browser.newContext({viewport:{width,height:950}}),page=await context.newPage(),errors=[];
  page.setDefaultTimeout(15000);page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
  await context.route('https://vida.test/**',route=>route.fulfill({contentType:'text/html',body:html(mode)}));
  await page.goto('https://vida.test/biblia');await page.locator('#versiculo-2 > p').waitFor();
  assert.equal(await page.getByRole('button',{name:'Activar marcador',exact:true}).count(),0);
  assert.equal(await page.getByRole('button',{name:'Activar selección de versículos',exact:true}).count(),0);
  assert.equal(await page.getByRole('button',{name:'Escuchar capítulo',exact:true}).count(),0);
  assert.equal(await page.getByRole('button',{name:'Ajustes de la Biblia',exact:true}).evaluate(button=>button.parentElement.children.length),3,'No quedan exactamente tres controles superiores');
  const gear=page.getByRole('button',{name:'Ajustes de la Biblia',exact:true});await gear.click();await expandSettings(page);
  await page.getByRole('region',{name:'Voz y velocidad de lectura',exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Blanco',exact:true}).count(),0);
  await page.getByRole('combobox',{name:'Voz de lectura',exact:true}).waitFor();
  await page.getByRole('slider',{name:'Velocidad de lectura',exact:true}).press('Home');
  await page.getByRole('slider',{name:'Velocidad de lectura',exact:true}).press('ArrowRight');
  await page.getByRole('combobox',{name:'Color de selección',exact:true}).selectOption('azul');
  await page.getByRole('combobox',{name:'Estilo de selección',exact:true}).selectOption('borde');
  await page.getByRole('combobox',{name:'Color del plumón',exact:true}).selectOption('verde');
  const thickness=page.getByRole('slider',{name:'Grosor del plumón',exact:true});await thickness.press('Home');await thickness.press('ArrowRight');
  await gear.click();await expandSettings(page);
  await page.locator('#versiculo-2 > p > sup').click();await play(page);
  assert.match(await page.evaluate(()=>window.spoken.text),/Segundo versículo/);
  assert.doesNotMatch(await page.evaluate(()=>window.spoken.text),/Texto bíblico/,'Leer un verso seleccionado incluyó otros');
  assert.equal(await page.evaluate(()=>Number(window.spoken.rate.toFixed(2))),.55);await stop(page);
  await page.getByRole('button',{name:'Limpiar selección',exact:true}).click();
  await page.evaluate(()=>{const spacer=document.createElement('div');spacer.id='fixture-scroll-space';spacer.style.height='1200px';document.body.appendChild(spacer);const slot=document.querySelector('#versiculo-2 [data-vida-bible-text]'),header=document.querySelector('select[aria-label="Libro de la Biblia"]').closest('.sticky');window.scrollTo(0,slot.getBoundingClientRect().top+window.scrollY-8)});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{const slot=document.querySelector('#versiculo-2 [data-vida-bible-text]'),header=document.querySelector('select[aria-label="Libro de la Biblia"]').closest('.sticky'),bottom=Math.max(0,header.getBoundingClientRect().bottom);if(slot.getBoundingClientRect().top<bottom+8)window.scrollBy(0,slot.getBoundingClientRect().top-bottom-8);requestAnimationFrame(resolve)})));
  await play(page);assert.match(await page.evaluate(()=>window.spoken.text),/Segundo versículo/);assert.doesNotMatch(await page.evaluate(()=>window.spoken.text),/Texto bíblico/,'Sin selección empezó fuera de la pantalla');await stop(page);
  await page.evaluate(()=>{document.getElementById('fixture-scroll-space').remove();window.scrollTo(0,0)});
  await page.locator('#versiculo-2 [data-vida-bible-text]').scrollIntoViewIfNeeded();
  const word=page.getByRole('button',{name:'Estudiar palabra: Segundo',exact:true});await word.click();await page.getByRole('dialog',{name:'Estudio de palabra: Segundo',exact:true}).waitFor();
  assert.equal(await page.locator('#versiculo-2 > p').getAttribute('aria-pressed'),'false');
  await page.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).click();
  assert.equal(await page.locator('[data-vida-verse-actions="true"]').count(),0,'Consultar una palabra abrió el menú de versículos');
  await page.locator('#versiculo-1 > p > sup').click();await page.locator('#versiculo-2 > p > sup').click();
  const compare=page.getByRole('button',{name:'Comparar versículo',exact:true});await compare.click();
  await page.getByRole('combobox',{name:'Versión de los versículos seleccionados',exact:true}).click();await page.getByRole('listbox',{name:'Versiones disponibles',exact:true}).getByRole('option',{name:'Otra versión de prueba',exact:true}).click();
  await page.locator('#compare-verse-2 [aria-hidden="false"]').filter({hasText:'Segundo en otra versión'}).waitFor();
  await play(page);assert.match(await page.evaluate(()=>window.spoken.text),/Mismo versículo en otra versión/);assert.match(await page.evaluate(()=>window.spoken.text),/Segundo en otra versión/);await stop(page);await compare.click();
  await page.getByRole('button',{name:'Guardar',exact:true}).click();await page.getByRole('button',{name:'Quitar',exact:true}).click();await page.waitForFunction(()=>window.favoriteWrites===4&&window.favs.size===0);
  await noSuccessToasts(page);await page.getByRole('button',{name:'Limpiar selección',exact:true}).click();
  await penOn(page);
  const slot1=page.locator('#versiculo-1 [data-vida-bible-text]');await slot1.getByText('Texto',{exact:true}).click();await page.locator('#versiculo-1 mark[data-vida-highlight]').first().waitFor();
  const from=await slot1.getByText('bíblico',{exact:true}).boundingBox(),to=await slot1.getByText('prueba',{exact:true}).boundingBox();
  await page.mouse.move(from.x+2,from.y+from.height/2);await page.mouse.down();await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:10});
  await page.locator('[data-vida-marker-preview] > div').first().waitFor();
  assert.equal(await page.evaluate(()=>window.getSelection().rangeCount),0,'El marcador utiliza selección nativa');
  const painted=await page.locator('[data-vida-marker-preview] > div').evaluateAll(rects=>rects.reduce((sum,rect)=>sum+rect.getBoundingClientRect().width,0));
  await page.mouse.move(from.x+2,from.y+from.height/2,{steps:8});
  assert.ok(await page.locator('[data-vida-marker-preview] > div').evaluateAll(rects=>rects.reduce((sum,rect)=>sum+rect.getBoundingClientRect().width,0))>=painted-1,'Retroceder borró tinta ya pintada');
  assert.equal(await slot1.evaluate(slot=>slot.dispatchEvent(new Event('selectstart',{bubbles:true,cancelable:true}))),false);
  assert.equal(await slot1.evaluate(slot=>slot.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))),false);
  await page.mouse.up();await page.waitForFunction(()=>window.markNotes?.[0]?.contexto.vidaBibleMarkerStore?.marks.length===2);
  assert.equal(await page.evaluate(()=>window.markNotes.length),1,'Dibujar creó una nota por trazo');
  assert.equal((await activeMarks(page))[0].pen.color,'verde');assert.equal((await activeMarks(page))[0].pen.thickness,6);
  const slot2=page.locator('#versiculo-2 [data-vida-bible-text]');await slot2.scrollIntoViewIfNeeded();
  const start=await slot2.getByText('Segundo',{exact:true}).boundingBox(),end=await slot2.getByText('prueba',{exact:true}).boundingBox(),touch=await context.newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:start.x+2,y:start.y+start.height/2}]});
  for(let step=1;step<=10;step++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+2+(end.x+end.width/2-start.x-2)*step/10,y:start.y+start.height/2+(end.y+end.height/2-start.y-start.height/2)*step/10}]});
  await page.locator('[data-vida-marker-preview]').waitFor();assert.equal(await page.evaluate(()=>window.getSelection().rangeCount),0);
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForFunction(()=>window.markNotes?.[0]?.contexto.vidaBibleMarkerStore?.marks.some(mark=>mark.verse===2));
  const markerButton=page.getByRole('button',{name:'Marcador bíblico',exact:true}),box=await markerButton.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(650);await page.mouse.up();
  await page.getByRole('button',{name:'Borrador bíblico',exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Borrador bíblico',exact:true}).evaluate(button=>button.dispatchEvent(new Event('selectstart',{bubbles:true,cancelable:true}))),false);
  assert.equal(await page.getByRole('button',{name:'Borrador bíblico',exact:true}).evaluate(button=>button.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))),false);

  const erasedWord=await slot2.getByText('Segundo',{exact:true}).boundingBox();
  await page.mouse.move(erasedWord.x+2,erasedWord.y+erasedWord.height/2);await page.mouse.down();
  await page.waitForFunction(()=>![...document.querySelectorAll('#versiculo-2 mark[data-vida-highlight]')].some(mark=>mark.textContent.includes('Segundo')));
  assert.equal(await page.locator('[data-vida-marker-preview]').count(),0,'El borrador muestra un recuadro');
  await page.mouse.up();

  await page.waitForFunction(()=>!window.markNotes.flatMap(note=>note.contexto?.vidaBibleMarkerStore?.marks??[]).some(mark=>mark.active!==false&&mark.verse===2&&mark.quote.includes('Segundo')));
  assert.ok((await activeMarks(page)).some(mark=>mark.verse===2&&mark.quote.includes('prueba')),'El borrador eliminó tinta no recorrida');
  assert.equal(await page.evaluate(()=>window.getSelection().rangeCount),0);
  const eraserBox=await page.getByRole('button',{name:'Borrador bíblico',exact:true}).boundingBox();await page.mouse.move(eraserBox.x+eraserBox.width/2,eraserBox.y+eraserBox.height/2);await page.mouse.down();await page.waitForTimeout(650);await page.mouse.up();await markerButton.waitFor();
  await noSuccessToasts(page);await penOn(page);assert.notEqual(await slot2.evaluate(slot=>getComputedStyle(slot.closest('article')).userSelect),'none');
  assert.equal(await slot2.evaluate(slot=>slot.dispatchEvent(new Event('selectstart',{bubbles:true,cancelable:true}))),true);
  await page.reload();await page.locator('#versiculo-1 mark[data-vida-highlight]').first().waitFor();
  await page.evaluate(()=>window.readerForOwner('different-user'));await page.waitForFunction(()=>!document.querySelector('mark[data-vida-highlight]'));
  await page.evaluate(()=>window.readerForOwner('fixture-user'));await page.locator('#versiculo-1 mark[data-vida-highlight]').first().waitFor();
  await page.getByRole('button',{name:/^Mis marcas/}).click();await page.getByRole('button',{name:'Enviar textos a una nota',exact:true}).click();await page.waitForFunction(()=>window.groupNoteWrites===1);
  assert.match(await page.evaluate(()=>window.savedNote.contenido),/Juan 1:1/);assert.match(await page.evaluate(()=>window.savedNote.contenido),/Juan 1:2/);
  await page.evaluate(()=>window.showNotes());await page.getByRole('heading',{name:'Cuaderno',exact:true}).waitFor();await page.getByText(/Tu espacio personal · 1 nota/).waitFor();
  assert.equal(await page.getByRole('button',{name:/^Abrir Marcas/}).count(),0,'El cuaderno muestra anotaciones como notas sueltas');
  const background=await page.locator('main').evaluate(main=>getComputedStyle(main).backgroundColor);assert.equal(background,mode==='oscuro'?'rgb(2, 6, 23)':mode==='sepia'?'rgb(239, 229, 208)':'rgb(247, 247, 244)');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('marker-fixture:fixture-user')).filter(note=>note.contexto.vidaBibleMarkerStore).length),1,'El Cuaderno eliminó el almacén de marcas');
  await page.getByRole('link',{name:'Volver a Biblia',exact:true}).click();await page.waitForFunction(()=>location.pathname==='/biblia');
  await page.evaluate(()=>window.readerForOwner('fixture-user'));await page.locator('#versiculo-2 > p').waitFor();
  const selectVerses=page.getByRole('button',{name:'Seleccionar versículos',exact:true});
  const verseActions=page.locator('[data-vida-verse-actions="true"]');
  await selectVerses.click();await page.locator('#versiculo-2 > p > [data-vida-bible-text]').getByText('Segundo',{exact:true}).click();await page.locator('#versiculo-1 > p > [data-vida-bible-text]').getByText('Texto',{exact:true}).click();
  assert.equal(await verseActions.evaluate(toolbar=>toolbar.parentElement.id),'versiculo-2');
  await compare.click();
  const comparedVersion=page.getByRole('combobox',{name:'Versión de los versículos seleccionados',exact:true});
  await comparedVersion.waitFor();
  await selectVerses.click();
  assert.equal(await selectVerses.getAttribute('aria-pressed'),'false');
  assert.equal(await verseActions.count(),0,'El menú siguió abierto al desactivar Seleccionar');
  assert.equal(await comparedVersion.count(),0,'El comparador siguió abierto al volver a leer');
  assert.equal(await page.getByRole('button',{name:'Limpiar selección',exact:true}).count(),0);
  assert.equal(await page.locator('#versiculo-2 > p').isVisible(),true);
  assert.equal(await page.locator('#versiculo-2 > p').getAttribute('aria-pressed'),'true','El verso perdió su selección al ocultar el menú');
  assert.ok(await page.locator('#versiculo-2 > p').getAttribute('style'),'El verso perdió el resaltado');
  await word.click();
  await page.getByRole('dialog',{name:'Estudio de palabra: Segundo',exact:true}).waitFor();
  await page.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).click();
  assert.equal(await verseActions.count(),0,'Consultar una palabra volvió a abrir el menú');
  await selectVerses.click();
  assert.equal(await verseActions.evaluate(toolbar=>toolbar.parentElement.id),'versiculo-2');
  await page.getByRole('button',{name:/^(Marcador|Borrador) bíblico$/}).click();
  assert.equal(await selectVerses.getAttribute('aria-pressed'),'false');
  assert.equal(await verseActions.count(),0,'Al cambiar al marcador siguió abierto el menú de selección');
  assert.equal(await page.locator('#versiculo-2 > p').getAttribute('aria-pressed'),'true');
  await selectVerses.click();
  await verseActions.waitFor();
  await page.getByRole('button',{name:'Crear nota de este versículo',exact:true}).click();await page.waitForFunction(()=>window.groupNoteWrites===2);
  assert.match(await page.evaluate(()=>window.savedNote.contenido),/Texto bíblico de prueba/);assert.match(await page.evaluate(()=>window.savedNote.contenido),/Segundo versículo de prueba/);assert.equal(await page.evaluate(()=>window.savedNote.contexto.seleccionBiblica.length),2);
  await noSuccessToasts(page);assert.deepEqual(errors,[]);
  console.log(`${width} ${mode}: tinta en vivo sin selección nativa, audio exacto/visible, ajustes separados, guardado agrupado y anotaciones privadas OK`);
  await context.close();
 }
 }finally{await browser.close()}
}
module.exports={run};if(require.main===module)run().catch(error=>{console.error(error);process.exit(1)});
