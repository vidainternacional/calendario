const {html}=require('./biblia-seleccion-continuidad.cjs'),assert=require('node:assert/strict');
const editorial=require('../../lib/biblia/rv1909-dictamenes-griego.json');
const glossaryNote='La coincidencia se basa en el significado del léxico. Queda por comprobar su relación con esta traducción.';
(async()=>{const {chromium}=require(process.env.VIDA_PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.VIDA_CHROMIUM_PATH,headless:true,args:['--no-sandbox']});try{for(const width of [320,390,820])for(const theme of ['claro','sepia','oscuro']){
 const page=await browser.newPage({viewport:{width,height:950},hasTouch:true,isMobile:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://vida.test/**',route=>route.fulfill({contentType:'text/html',body:html(theme).replace("{id:'MAT',name:'Mateo',numberOfChapters:28}","{id:'MAT',name:'Mateo',numberOfChapters:28},{id:'EXO',name:'Éxodo',numberOfChapters:40},{id:'DAN',name:'Daniel',numberOfChapters:12},{id:'PSA',name:'Salmos',numberOfChapters:150}")}));await page.goto('https://vida.test/biblia');await page.locator('#versiculo-1 > p > sup').click();await page.locator('#versiculo-2 > p > sup').click();await page.getByRole('combobox',{name:'Libro de la Biblia',exact:true}).selectOption('MAT');await page.locator('#versiculo-13 > p > sup').click();
 await page.evaluate(()=>{const api=require('@/app/actions/biblia');window.fd={'spa_r09:JHN:1':[1]};window.fw=[];api.favoritosDelCapitulo=async(t,b,c)=>window.fd[`${t}:${b}:${c}`]??[];api.toggleFavorito=async(input,addOnly,desired)=>{window.fw.push({...input,desired});if(window.failOne&&input.libro_id==='MAT')return{error:'fixture'};const key=`${input.traduccion}:${input.libro_id}:${input.capitulo}`,values=new Set(window.fd[key]??[]);if(desired===true||addOnly)values.add(input.verso);else if(desired===false)values.delete(input.verso);else values.has(input.verso)?values.delete(input.verso):values.add(input.verso);window.fd[key]=[...values];return{favorito:values.has(input.verso)}}});
 const star=page.locator('[data-vida-favorite-owner="react"]').first();await page.evaluate(()=>{const api=require('@/app/actions/biblia'),read=api.favoritosDelCapitulo;api.favoritosDelCapitulo=async(...args)=>{if(!window.released)await new Promise(resolve=>window.releaseFavoriteRead=()=>{window.released=true;resolve()});return read(...args)}});await star.evaluate(button=>{
  const animate=button.animate.bind(button);
  window.favoriteFlashBeforeWrite=false;
  button.animate=(frames,options)=>{
   if(options.duration===340&&window.fw.length===0)window.favoriteFlashBeforeWrite=true;
   return animate(frames,options);
  };
 });await star.tap();assert.ok(await page.evaluate(()=>window.favoriteFlashBeforeWrite),'El destello debe aparecer antes de la respuesta del servidor');assert.equal(await page.evaluate(()=>window.fw.length),0);assert.equal(await page.locator('[data-vida-favorite-verse="13"]').count(),1,'La estrella debe aparecer antes de que responda el servidor');assert.equal(await star.getAttribute('aria-pressed'),'true');await page.waitForFunction(()=>typeof window.releaseFavoriteRead==='function');await page.evaluate(()=>window.releaseFavoriteRead());await page.waitForFunction(()=>window.fw.length===2&&window.fd['spa_r09:MAT:1']?.includes(13));assert.equal(await star.getAttribute('aria-pressed'),'true');await page.evaluate(()=>{window.released=false;window.releaseFavoriteRead=null});await star.tap();assert.equal(await page.locator('[data-vida-favorite-verse="13"]').count(),0,'La estrella debe desaparecer antes de que responda el servidor');assert.equal(await page.evaluate(()=>window.fd['spa_r09:MAT:1'].includes(13)),true);assert.equal(await star.getAttribute('aria-pressed'),'false');await page.waitForFunction(()=>typeof window.releaseFavoriteRead==='function');await page.evaluate(()=>window.releaseFavoriteRead());await page.waitForFunction(()=>window.fw.length===5&&!window.fd['spa_r09:MAT:1']?.includes(13));assert.equal(await page.evaluate(()=>window.fd['spa_r09:JHN:1'].length),0);assert.equal(await page.locator('[data-vida-favorite-verse]').count(),0);
 await page.evaluate(()=>window.failOne=true);await star.tap();await page.waitForFunction(()=>window.toastCalls?.some(call=>call.type==='error'));assert.equal(await star.getAttribute('aria-pressed'),'false');assert.equal(await page.locator('[data-vida-favorite-verse="13"]').count(),0);assert.deepEqual(await page.evaluate(()=>window.fd['spa_r09:JHN:1'].sort()),[1,2]);await page.evaluate(()=>window.failOne=false);await star.tap();await page.waitForFunction(()=>window.fd['spa_r09:MAT:1']?.includes(13));assert.equal(await page.evaluate(()=>window.fw.length),9,'El reintento modificó favoritos ya confirmados');
 await page.getByRole('button',{name:/^Mis marcas/}).click();await page.getByRole('button',{name:'Limpiar selección completa',exact:true}).click();await page.getByRole('button',{name:/^Mis marcas/}).click();await page.locator('#versiculo-13 > p > sup').click();await star.tap();await page.waitForFunction(()=>!window.fd['spa_r09:MAT:1'].includes(13));assert.deepEqual(await page.evaluate(()=>window.fd['spa_r09:JHN:1'].sort()),[1,2]);assert.equal(await star.evaluate(button=>button.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))),false);
 await page.evaluate(()=>{window.released=false;window.releaseFavoriteRead=null});await star.tap();assert.equal(await page.locator('[data-vida-favorite-verse="13"]').count(),1);await page.waitForFunction(()=>typeof window.releaseFavoriteRead==='function');await star.tap();assert.equal(await page.locator('[data-vida-favorite-verse="13"]').count(),0,'El segundo toque debe ocultar la estrella aun con el primero pendiente');await page.evaluate(()=>window.releaseFavoriteRead());await page.waitForFunction(()=>window.fw.length===12);assert.equal(await page.evaluate(()=>window.fd['spa_r09:MAT:1'].includes(13)),false);assert.equal(await page.locator('[data-vida-favorite-verse="13"]').count(),0,'La primera respuesta no debe restaurar la estrella');
 await page.evaluate(()=>{const fetch=window.fetch;window.fetch=async url=>String(url).includes('/JHN/3.json')||String(url).includes('/JHN/4.json')?{ok:true,json:async()=>({chapter:{content:[{type:'verse',number:1,content:[String(url).includes('/3.json')?'Y dijo Dios sobre la tierra.':'מַלְכָּא.']}]}})}:fetch(url);require('@/app/actions/biblia-palabras').cargarPalabrasDelVersiculo=async reference=>({status:'ready',editions:[{language:reference.includes('4:')?'aramaic':'hebrew',originalText:'אָמַר אֱלֹהִים אָרֶץ',source:{name:'Fuente editorial de prueba',attribution:'Prueba'},words:reference.includes('4:')?[{displayWordIndex:1,surfaceForm:'מַלְכָּא',glossEs:null,morphemes:[{tokenKind:'word',lexicalId:'A1',lemma:'מֶלֶךְ',glossEs:null}]}]:[{displayWordIndex:1,surfaceForm:'אָמַר',transliteration:'amar',glossEs:'decir',morphemes:[{tokenKind:'word',lexicalId:'H559',lemma:'אָמַר',glossEs:'decir'}]},{displayWordIndex:2,surfaceForm:'אֱלֹהִים',glossEs:'Dios',morphemes:[{tokenKind:'word',lexicalId:'H430',lemma:'אֱלֹהִים',glossEs:'Dios'}]},{displayWordIndex:3,surfaceForm:'אָרֶץ',glossEs:'país; planeta',morphemes:[{tokenKind:'word',lexicalId:'H776',lemma:'אֶרֶץ',glossEs:'país; planeta'}]}]}]})});
 await page.getByRole('combobox',{name:'Libro de la Biblia',exact:true}).selectOption('JHN');await page.getByRole('combobox',{name:'Capítulo',exact:true}).selectOption('3');const said=page.getByRole('button',{name:'Estudiar palabra: dijo',exact:true});await said.waitFor();await said.tap();let dialog=page.getByRole('dialog');await dialog.getByText(/Traducción del léxico:/).waitFor();
 const lexicalTitle=dialog.getByText('Término del léxico · Hebreo',{exact:true});
 const lexicalDetails=dialog.getByText('Otros sentidos y detalles',{exact:true});
 const lexicalNote=dialog.getByText(glossaryNote,{exact:true});
 assert.equal(await lexicalTitle.isVisible(),true);
 const originalToggle=dialog.getByText('Consultar el original de este versículo',{exact:true});
 assert.equal(await dialog.getByLabel('Texto original seleccionable').count(),0);
 await originalToggle.tap();
 await dialog.getByLabel('Texto original seleccionable').waitFor();
 await originalToggle.tap();
 await dialog.getByLabel('Texto original seleccionable').waitFor({state:'hidden'});
 await lexicalNote.waitFor({state:'attached'});
 assert.equal(await lexicalNote.isVisible(),false);
 await lexicalDetails.tap();
 await lexicalNote.waitFor({state:'visible'});
 await lexicalDetails.tap();
 await lexicalNote.waitFor({state:'hidden'});
 assert.equal(await dialog.getByText(/Palabra original ·/).count(),0);assert.match(await dialog.textContent(),/אָמַר/);assert.match(await dialog.textContent(),/decir/);const box=await dialog.boundingBox(),anchor=await said.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=950,'La ficha debe caber en la pantalla');assert.ok(box.y>=anchor.y+anchor.height-1||box.y+box.height<=anchor.y+1||box.x>=anchor.x+anchor.width-1||box.x+box.width<=anchor.x+1,'La ficha no debe tapar la palabra');await page.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();const earth=page.getByRole('button',{name:'Estudiar palabra: tierra',exact:true});
 await earth.tap();
 const originalVerse=dialog.getByLabel('Texto original seleccionable');
 await originalVerse.waitFor();
 assert.equal(await dialog.getByRole('heading',{name:'Original del versículo',exact:true}).count(),1);
 assert.equal(await earth.getAttribute('data-vida-study-active'),'true');
 assert.equal(await dialog.getByLabel('Palabra en el versículo').count(),0);
 assert.doesNotMatch(await dialog.textContent(),/No hay una correspondencia/);
 assert.equal(await originalVerse.getByRole('button',{name:'Consultar אָרֶץ',exact:true}).count(),1);
 assert.equal(await dialog.getByText('אָמַר אֱלֹהִים אָרֶץ',{exact:true}).count(),1,'Se duplicó el texto original');
 const originalSource=dialog.getByText('Fuente editorial de prueba · Prueba',{exact:true});
 const originalSourceToggle=dialog.getByText('Fuente del texto original',{exact:true});
 await originalSource.waitFor({state:'attached'});
 assert.equal(await originalSource.isVisible(),false);
 await originalSourceToggle.tap();
 await originalSource.waitFor({state:'visible'});
 await originalSourceToggle.tap();
 await originalSource.waitFor({state:'hidden'});
 await dialog.getByRole('button',{name:'Consultar אָרֶץ',exact:true}).tap();
 const original=dialog.getByRole('region',{name:'Ficha del término original'});
 await original.getByText(/país; planeta/).waitFor();
 const deity=originalVerse.getByRole('button',{name:'Consultar אֱלֹהִים',exact:true});
 await deity.tap();
 await original.getByText('Traducción del léxico: Dios',{exact:true}).waitFor();
 assert.equal(await deity.getAttribute('aria-pressed'),'true');
 await originalVerse.getByRole('button',{name:'Consultar אָרֶץ',exact:true}).tap();
 await original.getByText(/país; planeta/).waitFor();
 assert.equal(await original.getByText(/Ver concordancias de esta palabra/).count(),1);
 assert.equal(await dialog.getByText(/Correspondencia revisada/).count(),0);
 await dialog.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();
 await page.locator('#versiculo-1 > p > sup').tap();assert.equal(await page.getByRole('button',{name:'Ver vocabulario original',exact:true}).count(),0);await said.tap();dialog=page.getByRole('dialog');assert.equal(await dialog.getByText('Ver palabras originales del pasaje',{exact:true}).count(),0);assert.equal(await dialog.getByText('אָרֶץ',{exact:true}).count(),0);assert.equal(await page.locator('#versiculo-1 > p').getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();
 await page.getByRole('combobox',{name:'Capítulo',exact:true}).selectOption('4');await page.getByRole('button',{name:'Estudiar palabra: מַלְכָּא',exact:true}).tap();dialog=page.getByRole('dialog');await dialog.getByText(/Palabra original · Arameo/).waitFor();assert.match(await dialog.textContent(),/מֶלֶךְ/);assert.doesNotMatch(await dialog.textContent(),/No hay una glosa española aprobada/);if(width===320&&theme==='claro'){
 await page.evaluate(()=>{const fetch=window.fetch;window.fetch=async url=>String(url).includes('/EXO/12.json')?{ok:true,json:async()=>({chapter:{content:[{type:'verse',number:12,content:['Así en los hombres como en las bestias.']},{type:'verse',number:48,content:['Mas si algún extranjero peregrinare contigo.']}]}})}:fetch(url);const load=require('@/app/actions/biblia-palabras').cargarPalabrasDelVersiculo;require('@/app/actions/biblia-palabras').cargarPalabrasDelVersiculo=async reference=>!reference.includes('EXO 12:')?load(reference):({status:'ready',editions:[{language:'hebrew',source:{name:'Corpus verificado',attribution:'Prueba'},words:reference.endsWith(':48')?[{displayWordIndex:2,surfaceForm:'יָג֨וּר',glossEs:'residir temporalmente',morphemes:[{tokenKind:'word',lexicalId:'H1481A',lemma:'גּוּר',glossEs:'residir temporalmente',alternativeGlossesEs:['morar temporalmente','residir temporalmente'],definition:'Definición larga de prueba.'}]}]:[{displayWordIndex:11,surfaceForm:'אָדָ֖ם',glossEs:'hombre',morphemes:[{tokenKind:'word',lexicalId:'H0120G',lemma:'אָדָם',glossEs:'hombre'}]}]}]})});
 await page.getByRole('combobox',{name:'Libro de la Biblia',exact:true}).selectOption('EXO');await page.getByRole('combobox',{name:'Capítulo',exact:true}).selectOption('12');
 for(const [term,gloss] of [['peregrinare','residir temporalmente'],['hombres','hombre']]){
  await page.getByRole('button',{name:`Estudiar palabra: ${term}`,exact:true}).tap();
  dialog=page.getByRole('dialog',{name:`Estudio de palabra: ${term}`,exact:true});await dialog.getByText('Correspondencia revisada en este pasaje · RV1909',{exact:true}).waitFor();assert.match(await dialog.textContent(),new RegExp(gloss));
  assert.equal(await dialog.getByText(glossaryNote,{exact:true}).count(),0);
  const context=dialog.locator('[aria-label="En este pasaje"]');await context.waitFor();assert.match(await context.textContent(),term==='peregrinare'?/forastero/:/personas/);
  assert.equal(await dialog.getByText('Ver concordancias de esta palabra',{exact:true}).isVisible(),true);
  if(term==='peregrinare'){const details=dialog.getByText('Otros sentidos y detalles',{exact:true}),definition=dialog.getByText('Definición larga de prueba.',{exact:false});assert.equal(await definition.isVisible(),false);await details.tap();assert.equal(await definition.isVisible(),true);assert.match(await details.locator('..').textContent(),/morar temporalmente/);}
  await dialog.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();
 }
 console.log('Éxodo 12:12 y 12:48: palabras revisadas accesibles desde el texto');
 await page.evaluate(()=>{const fetch=window.fetch;window.fetch=async url=>String(url).includes('/DAN/2.json')?{ok:true,json:async()=>({chapter:{content:[{type:'verse',number:5,content:['Respondió el rey y dijo a los caldeos.']},{type:'verse',number:37,content:['El Dios del cielo te ha dado reino.']}]}})}:fetch(url);const api=require('@/app/actions/biblia-palabras'),load=api.cargarPalabrasDelVersiculo,source={label:'STEPBible / Tyndale House · CC BY 4.0',url:'https://github.com/STEPBible/STEPBible-Data'};const w=(displayWordIndex,lexicalId,lemma,glossEs)=>({displayWordIndex,surfaceForm:lemma,glossEs,morphemes:[{tokenKind:'word',lexicalId,lemma,glossEs,studyGlossSource:source}]});api.cargarPalabrasDelVersiculo=async ref=>!ref.includes('DAN 2:')?load(ref):({status:'ready',editions:[{language:'aramaic',source:{name:'Corpus arameo',attribution:'Prueba'},words:ref.endsWith(':5')?[w(2,'H4430','מֶ֫לֶךְ','rey')]:[w(6,'H0426','אֱלָהּ','Dios'),w(8,'H4437','מַלְכוּ','reino')]}]})});
 await page.getByRole('combobox',{name:'Libro de la Biblia',exact:true}).selectOption('DAN');await page.getByRole('combobox',{name:'Capítulo',exact:true}).selectOption('2');
 for(const [term,context] of [['rey',/Nabucodonosor/],['Dios',/Dios del cielo/],['reino',/poder de gobernar/]]){
   await page.getByRole('button',{name:`Estudiar palabra: ${term}`,exact:true}).tap();dialog=page.getByRole('dialog',{name:`Estudio de palabra: ${term}`,exact:true});
   await dialog.getByText('Glosa de estudio:',{exact:false}).waitFor();
   const attribution=dialog.getByRole('link',{name:/STEPBible/,includeHidden:true});
   await attribution.waitFor({state:'attached'});
   assert.equal(await attribution.isVisible(),false);
   await dialog.getByText('Otros sentidos y detalles',{exact:true}).tap();
   await attribution.waitFor({state:'visible'});
   assert.equal(await attribution.getAttribute('href'),'https://github.com/STEPBible/STEPBible-Data');
   assert.match(await dialog.locator('[aria-label="En este pasaje"]').textContent(),context);
   await dialog.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();
 }
 console.log('Daniel 2:5 y 2:37: glosa aramea atribuida, contexto y ficha desde el texto OK');
 await page.evaluate(()=>{
  const fetch=window.fetch;
  const text='Salmo de David. BENDITO sea Jehová, mi roca, que enseña mis manos á la batalla, y mis dedos á la guerra:';
  window.fetch=async url=>String(url).includes('/PSA/144.json')
    ?{ok:true,json:async()=>({chapter:{content:[{type:'verse',number:1,content:[text]}]}})}
    :fetch(url);
  const api=require('@/app/actions/biblia-palabras'),load=api.cargarPalabrasDelVersiculo;
  api.cargarPalabrasDelVersiculo=async ref=>ref==='PSA 144:1'
    ?{status:'ready',editions:[{language:'hebrew',source:{name:'Corpus verificado',attribution:'Prueba'},words:[
      {displayWordIndex:6,surfaceForm:'לַקְרָב',glossEs:'a + batalla',morphemes:[
        {morphemeIndex:1,tokenKind:'prefix',lexicalId:'H9005',lemma:'לְ',surfaceForm:'לַ',glossEs:'a'},
        {morphemeIndex:2,tokenKind:'word',lexicalId:'H7128',lemma:'קְרָב',surfaceForm:'קְרָב',glossEs:'batalla'},
      ]},
    ]}]}
    :load(ref);
 });
 await page.getByRole('combobox',{name:'Libro de la Biblia',exact:true}).selectOption('PSA');
 await page.getByRole('combobox',{name:'Capítulo',exact:true}).selectOption('144');
 const prepositions=page.getByRole('button',{name:'Estudiar palabra: á',exact:true});
 await prepositions.first().tap();
 dialog=page.getByRole('dialog');
 await dialog.getByText('Correspondencia revisada en este pasaje · RV1909',{exact:true}).waitFor();
 assert.equal(await dialog.getByText('Traducción del léxico: a',{exact:true}).isVisible(),true);
 assert.equal(await dialog.getByText('Ver concordancias de esta palabra',{exact:true}).count(),0);
 await dialog.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();
 await prepositions.last().tap();
 await dialog.getByText(/Término del léxico ·/).waitFor();
 assert.equal(await dialog.getByText(glossaryNote,{exact:true}).isVisible(),false);
 assert.equal(await dialog.getByText(/Correspondencia revisada/).count(),0);
 console.log('Salmo 144:1: el primer á abre su prefijo, el segundo conserva su estado');
 await page.route('https://vida.test/juan',route=>route.fulfill({contentType:'text/html',body:html(theme).replace("window.readerForOwner('fixture-user');","")}));
 await page.goto('https://vida.test/juan');
 await page.evaluate(()=>{
  const fetch=window.fetch;
  window.fetch=async url=>String(url).includes('/JHN/1.json')
    ?{ok:true,json:async()=>({chapter:{content:[{type:'verse',number:1,content:['En el principio era el Verbo, y el Verbo era con Dios, y el Verbo era Dios.']}]}})}
    :fetch(url);
  const api=require('@/app/actions/biblia-palabras'),load=api.cargarPalabrasDelVersiculo;
  const word=(displayWordIndex,lexicalId,surfaceForm,glossEs)=>({displayWordIndex,surfaceForm,glossEs,morphemes:[{tokenKind:'word',lexicalId,lemma:surfaceForm,glossEs}]});
  api.cargarPalabrasDelVersiculo=async ref=>ref==='JHN 1:1'?({status:'ready',editions:[{language:'greek',source:{name:'Corpus verificado',attribution:'Prueba'},words:[
    word(2,'G0746','ἀρχῇ','principio'),word(5,'G3056','λόγος','palabra'),word(8,'G3056','λόγος','palabra'),word(17,'G3056','λόγος','palabra'),
    word(12,'G2316A','θεόν','Dios'),word(14,'G2316A','θεός','Dios')
  ]}]}):load(ref);
  window.readerForOwner('fixture-user');
 });
 await page.getByRole('combobox',{name:'Libro de la Biblia',exact:true}).selectOption('JHN');
 await page.getByRole('combobox',{name:'Capítulo',exact:true}).selectOption('1');
 for(const [term,index,context] of [['principio',0,/ya existía/],['Verbo',0,/primera mención/],['Verbo',1,/segunda mención/],['Verbo',2,/cierre/],['Dios',0,/primera mención/],['Dios',1,/segunda mención/]]){
   await page.getByRole('button',{name:`Estudiar palabra: ${term}`,exact:true}).nth(index).tap();
   dialog=page.getByRole('dialog',{name:`Estudio de palabra: ${term}`,exact:true});
   await dialog.getByText('Correspondencia revisada en este pasaje · RV1909',{exact:true}).waitFor();
   assert.match(await dialog.locator('[aria-label="En este pasaje"]').textContent(),context);
   await dialog.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();
 }
 console.log('Juan 1:1: las seis posiciones abren su propia ficha griega');
 await page.route('https://vida.test/3juan',route=>route.fulfill({
  contentType:'text/html',
  body:html(theme).replace("window.readerForOwner('fixture-user');",""),
 }));
 await page.goto('https://vida.test/3juan');
 await page.evaluate(entry=>{
  const fetch=window.fetch;
  window.fetch=async url=>{
   if(String(url).includes('/books.json'))return{ok:true,json:async()=>({books:[{id:'3JN',name:'3 Juan',numberOfChapters:1}]})};
   if(String(url).includes('/3JN/1.json'))return{ok:true,json:async()=>({chapter:{content:[
    {type:'verse',number:1,content:['EL anciano al muy amado Gaio, al cual yo amo en verdad.']},
    {type:'verse',number:2,content:['El anciano saluda.']},
   ]}})};
   return fetch(url);
  };
  const word=(displayWordIndex,lexicalId,surfaceForm,glossEs)=>({displayWordIndex,surfaceForm,glossEs,morphemes:[{tokenKind:'word',lexicalId,lemma:surfaceForm,glossEs}]});
  require('@/app/actions/biblia-palabras').cargarPalabrasDelVersiculo=async ()=>({
   status:'ready',dictamen:{texto:entry.texto,grupos:entry.grupos},editions:[{language:'greek',source:{name:'Corpus verificado',attribution:'Prueba'},words:[
    word(2,'G4245','πρεσβύτερος','anciano'),word(5,'G0027','ἀγαπητῷ','amado'),word(6,'G3739','ὃν','al cual'),
   ]}],
  });
  localStorage.removeItem('vida-biblia-posicion');
  window.readerForOwner('fixture-user');
 },editorial['3JN.1.1']);
 for(const [term,label] of [['anciano','Correspondencia revisada en este pasaje · RV1909'],['cual','Expresión revisada'],['muy','Sin equivalente individual']]){
  await page.locator('#versiculo-1').getByRole('button',{name:`Estudiar palabra: ${term}`,exact:true}).tap();
  dialog=page.getByRole('dialog',{name:`Estudio de palabra: ${term}`,exact:true});
  await dialog.getByText(label,{exact:true}).waitFor();
  if(term==='cual')assert.equal(await dialog.getByText('ὃν',{exact:true}).isVisible(),true);
  if(term==='muy')assert.equal(await dialog.getByText(glossaryNote,{exact:true}).count(),0);
  await dialog.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();
 }
 await page.locator('#versiculo-2').getByRole('button',{name:'Estudiar palabra: anciano',exact:true}).tap();
 dialog=page.getByRole('dialog',{name:'Estudio de palabra: anciano',exact:true});
 await dialog.getByText(/Término del léxico ·/).waitFor();
 assert.equal(await dialog.getByText(glossaryNote,{exact:true}).isVisible(),false);
 assert.equal(await dialog.getByText(/Correspondencia revisada/).count(),0);
 await dialog.getByRole('button',{name:'Cerrar estudio de palabra',exact:true}).tap();
 console.log('3 Juan: vínculo individual, expresión, ausencia de equivalente y rechazo cuando cambia el texto');




 }assert.deepEqual(errors,[]);console.log(`${width} ${theme}: destello inmediato, favoritos mixtos/error y ficha directa sin inventar glosas OK`);await page.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
