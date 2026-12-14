const assert = require('node:assert/strict')
const fs = require('node:fs')
const { html } = require('./biblia-seleccion-continuidad.cjs')
const { chromium } = require(process.env.VIDA_PLAYWRIGHT_MODULE || 'playwright')

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.VIDA_CHROMIUM_PATH })
  try {
    for (const [theme, shade] of [['claro','247, 247, 244'], ['sepia','239, 229, 208'], ['oscuro','2, 6, 23']]) {
      const page = await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true })
      const errors = []
      page.on('pageerror', error=>errors.push(error.message))
      const css = fs.readFileSync('app/cuaderno-fase-g.css','utf8')
      await page.route('https://vida.test/biblia',route=>route.fulfill({
        contentType:'text/html',
        body:html(theme).replace("window.readerForOwner('fixture-user');",'')+`<style>${css}</style>`,
      }))
      await page.goto('https://vida.test/biblia')
      await page.evaluate(()=>{
        const old=window.fetch
        const json=value=>({ok:true,json:async()=>value})
        window.attempts=[]
        window.bookFailures=1
        window.fetch=async (url,init)=>{
          window.attempts.push(String(url))
          if(String(url).endsWith('/available_translations.json')){
            const {translations}=await (await old(url,init)).json()
            return json({translations:[...translations,{id:'hbo_wlc',language:'hbo',name:'Biblia hebrea · Tanaj',shortName:'WLC'},{id:'grc_gtr',language:'grc',name:'Nuevo Testamento en griego · Textus Receptus',shortName:'TR'}]})
          }
          if(String(url).endsWith('/grc_gtr/books.json')) return json({books:[{id:'JHN',name:'Κατά Ιωάννην',numberOfChapters:21}]})
          if(String(url).endsWith('/grc_gtr/JHN/1.json')) return json({chapter:{content:[{type:'verse',number:1,content:['Ἐν ἀρχῇ ἦν ὁ Λόγος.']}]}})
          if(String(url).endsWith('/hbo_wlc/books.json')) return json({books:[{id:'GEN',name:'בראשית',numberOfChapters:50}]})
          if(String(url).endsWith('/hbo_wlc/GEN/1.json')) return json({chapter:{content:[{type:'verse',number:1,content:['בְּרֵאשִׁית בָּרָא אֱלֹהִים']}]}})
          if(String(url).includes('/missing/books.json')){
            await new Promise(resolve=>window.releaseSlow=resolve)
            return json({books:[{id:'MAT',name:'Mateo',numberOfChapters:2}]})
          }
          if(String(url).includes('/alternate/books.json')){
            return json({books:[{id:'JHN',name:'Evangelio según Juan',numberOfChapters:2,chapterNumbers:[3,7]}]})
          }
          if(String(url).includes('/broken/books.json')){
            if(window.bookFailures-- > 0) return {ok:false}
            return json({books:[{id:'JHN',name:'Juan',numberOfChapters:1}]})
          }
          if(String(url).includes('/broken/JHN/1.json')){
            if(!window.retriedEmpty){window.retriedEmpty=true;return json({chapter:{content:[]}})}
            return json({chapter:{content:[{type:'verse',number:1,content:['Texto recuperado']}]}})
          }
          return old(url,init)
        }
        window.readerForOwner('fixture-user')
      })
      const version=page.getByRole('combobox',{name:'Versión',exact:true})
      const chapter=page.getByRole('combobox',{name:'Capítulo',exact:true})
      await page.locator('#versiculo-1').waitFor()
      await chapter.selectOption('12')
      await page.locator('#versiculo-1').waitFor()
      await version.selectOption('missing')
      await page.waitForFunction(()=>typeof window.releaseSlow==='function')
      await version.selectOption('alternate')
      await page.getByText('Mismo versículo en otra versión',{exact:false}).first().waitFor()
      await page.evaluate(()=>window.releaseSlow())
      assert.equal(await chapter.inputValue(),'3')
      assert.equal(await page.getByRole('combobox',{name:'Libro de la Biblia',exact:true}).inputValue(),'JHN')
      assert.ok((await page.evaluate(()=>window.attempts)).every(url=>!url.includes('/alternate/JHN/12.json')&&!url.includes('/alternate/JHN/1.json')&&!url.includes('/missing/JHN/12.json')))
      assert.deepEqual(await chapter.locator('option').evaluateAll(options=>options.map(o=>o.value)),['3','7'])
      await version.selectOption('broken')
      await page.getByText('No se pudieron cargar los libros.',{exact:true}).waitFor()
      const retry=page.getByRole('button',{name:'Intentar de nuevo',exact:true})
      await retry.tap()
      await page.getByText('No se pudo cargar el capítulo.',{exact:true}).waitFor()
      await retry.tap()
      await page.getByText('Texto recuperado',{exact:false}).first().waitFor()
      await version.selectOption('hbo_wlc')
      const hebrew=page.locator('#versiculo-1 p[lang=he]')
      await hebrew.getByText('בְּרֵאשִׁית בָּרָא אֱלֹהִים').waitFor()
      assert.equal(await hebrew.getAttribute('dir'),'rtl')
      assert.equal(await page.getByRole('combobox',{name:'Libro de la Biblia',exact:true}).inputValue(),'GEN')
      await hebrew.locator('sup').tap()
      const compare=page.getByRole('button',{name:'Comparar versículo',exact:true})
      await compare.tap()
      await page.getByRole('combobox',{name:'Versión de los versículos seleccionados',exact:true}).tap()
      await page.getByRole('listbox',{name:'Versiones disponibles'}).getByRole('option',{name:'Reina Valera 1909',exact:true}).tap()
      const notice=page.locator('[aria-hidden="false"]').getByText('El Tanaj usa numeración hebrea.',{exact:false})
      await notice.waitFor()
      assert.ok(!(await page.evaluate(()=>window.attempts)).some(url=>url.includes('/spa_r09/GEN/1.json')))
      await compare.tap()
      await version.selectOption('grc_gtr')
      const greek=page.locator('#versiculo-1 p[lang=grc]')
      await greek.getByText('Ἐν ἀρχῇ ἦν ὁ Λόγος.').waitFor()
      assert.equal(await greek.getAttribute('dir'),'ltr')
      await greek.locator('sup').tap()
      await page.getByRole('button',{name:'Comparar versículo',exact:true}).tap()
      await page.getByRole('combobox',{name:'Versión de los versículos seleccionados',exact:true}).tap()
      await page.getByRole('listbox',{name:'Versiones disponibles'}).getByRole('option',{name:'Reina Valera 1909',exact:true}).tap()
      await page.locator('[aria-hidden="false"]').getByText('Texto bíblico de prueba').waitFor()
      await page.getByRole('button',{name:'Comparar versículo',exact:true}).tap()
      await greek.locator('sup').tap()
      await page.getByRole('button',{name:'Notas',exact:true}).tap()
      const cover=page.locator('.vida-cuaderno-notas-cover')
      await cover.waitFor()
      const palette=await cover.evaluate(element=>({
        plate:getComputedStyle(element).backgroundColor,
        fade:getComputedStyle(element,'::after').backgroundImage,
        shadow:getComputedStyle(element).boxShadow,
        rootTarget:document.documentElement.dataset.vidaCuadernoTarget,
      }))
      assert.equal(palette.rootTarget,undefined)
      assert.equal(palette.plate,`rgb(${shade})`)
      assert.ok(palette.fade.includes(`rgb(${shade})`))
      assert.ok(palette.shadow.includes(theme==='claro'?'255, 255, 255':shade))
      assert.deepEqual(errors,[])
      console.log(`${theme}: cambios rápidos de versión, recuperación, Tanaj RTL y griego y placa de Nueva nota verificados`)
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

run().catch(error=>{console.error(error);process.exitCode=1})
