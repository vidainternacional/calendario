// Ejecutar después de npm run build. Los servicios y datos de este recorrido están aislados.
const assert = require('node:assert/strict')
const { html } = require('./biblia-seleccion-continuidad.cjs')
const { chromium } = require(process.env.VIDA_PLAYWRIGHT_MODULE || 'playwright')

const preferenceKey = 'vida-biblia-preferencias'
const definition = 'Definición extensa para verificar el desplazamiento dentro de la ficha. '.repeat(24).trim()
const fontSize = locator => locator.evaluate(element => parseFloat(getComputedStyle(element).fontSize))

async function checkCard(page, theme, width) {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('https://vida.test/**', route => route.fulfill({
    contentType: 'text/html',
    body: html(theme)
      .replace("localStorage.setItem('vida-biblia-preferencias'", "if (!localStorage.getItem('vida-biblia-preferencias')) localStorage.setItem('vida-biblia-preferencias'")
      .replace("language:'greek'", "language:'hebrew'")
      .replaceAll('λόγος', 'אָמַר')
      .replace("lemma:'אָמַר',tokenKind", `lemma:'אָמַר',definition:${JSON.stringify(definition)},tokenKind`),
  }))
  await page.goto('https://vida.test/biblia')
  const settings = page.getByRole('button', { name: 'Ajustes de la Biblia' })
  const disclosure = page.getByText('Ficha de palabras originales', { exact: true })
  const preview = page.getByRole('region', { name: 'Vista previa de la ficha de palabras' })
  const size = page.getByRole('combobox', { name: 'Tamaño del texto de la ficha' })
  const word = page.getByRole('button', { name: /^Estudiar palabra: Segundo$/i })
  await word.waitFor()
  const verseSize = await fontSize(word)
  await settings.click()
  assert.equal(await preview.isVisible(), false)
  await disclosure.click()
  assert.equal(await size.inputValue(), 'normal')
  const originalPreview = preview.locator('[lang=he]')
  assert.equal(await fontSize(originalPreview), 36)
  assert.ok(await fontSize(preview.getByRole('heading', { name: 'pastor' })) > await fontSize(preview.getByText('Salmos 23:1')))
  await size.selectOption('grande')
  assert.equal(await fontSize(originalPreview), 40)
  await size.selectOption('muy-grande')
  assert.equal(await fontSize(originalPreview), 44)
  const sampleHeading = preview.getByRole('heading', { name: 'En este pasaje' })
  const sampleBody = preview.getByText('El salmista describe', { exact: false })
  assert.ok(await fontSize(preview.getByRole('heading', { name: 'pastor' })) > await fontSize(sampleHeading))
  assert.ok(await fontSize(sampleHeading) > await fontSize(sampleBody))
  assert.equal(await fontSize(sampleBody), 22)
  const extraSample = preview.getByText('La imagen del pastor continúa', { exact: false })
  assert.equal(await extraSample.isVisible(), false)
  await preview.getByText('Otros sentidos y detalles', { exact: true }).tap()
  assert.equal(await extraSample.isVisible(), true)
  assert.equal(await fontSize(extraSample), 22)
  const previewColor = await preview.evaluate(element => getComputedStyle(element).backgroundColor)
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).fichaPalabras === 'muy-grande', preferenceKey)
  await settings.click()
  assert.equal(await fontSize(word), verseSize)
  await page.reload()
  await word.tap()
  const dialog = page.getByRole('dialog')
  const original = dialog.locator('[lang=he]')
  await original.waitFor()
  assert.equal(await fontSize(original), 44)
  assert.equal(await dialog.evaluate(element => getComputedStyle(element).backgroundColor), previewColor)
  assert.equal(await dialog.getByText(/Traducción del léxico/).isVisible(), true)
  const details = dialog.getByText('Otros sentidos y detalles', { exact: true })
  assert.equal(await dialog.getByText(definition, { exact: false }).isVisible(), false)
  await details.tap()
  const longText = dialog.getByText(definition, { exact: false })
  await longText.waitFor()
  assert.equal(await fontSize(longText), 22)
  assert.equal(await dialog.evaluate(element => element.scrollHeight > element.clientHeight && element.scrollWidth <= element.clientWidth + 1), true)
  await dialog.evaluate(element => { element.scrollTop = element.scrollHeight })
  assert.ok(await dialog.evaluate(element => element.scrollTop) > 0)
  const box = await dialog.boundingBox()
  assert.ok(box && box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= 850)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await word.evaluate(element => document.activeElement === element), true)
  assert.deepEqual(errors, [])
  console.log(`${width}px · ${theme}: vista previa, persistencia, jerarquía, desplazamiento y retorno del foco`)
}

async function checkPhilemon(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 850 }, hasTouch: true, isMobile: true })
  const decision = require('../../lib/biblia/rv1909-dictamenes-griego.json')['PHM.1.20']
  try {
    const body = html('claro').replace("window.readerForOwner('fixture-user');", '')
    await page.route('https://vida.test/**', route => route.fulfill({ contentType: 'text/html', body }))
    await page.goto('https://vida.test/biblia')
    await page.evaluate(entry => {
      const fetch = window.fetch
      window.fetch = async url => {
        if (url.includes('/books.json')) return { ok: true, json: async () => ({ books: [{ id: 'PHM', name: 'Filemón', numberOfChapters: 1 }] }) }
        if (url.includes('/PHM/1.json')) return { ok: true, json: async () => ({ chapter: { content: [
          { type: 'verse', number: 20, content: ['Sí, hermano, góceme yo de ti en el Señor; recrea mis entrañas en el Señor.'] },
        ] } }) }
        return fetch(url)
      }
      const word = (displayWordIndex, lexicalId, surfaceForm, glossEs) => ({
        displayWordIndex, surfaceForm, glossEs, morphemes: [{ tokenKind: 'word', lexicalId, lemma: surfaceForm, glossEs }],
      })
      require('@/app/actions/biblia-palabras').cargarPalabrasDelVersiculo = async () => ({
        status: 'ready', dictamen: { texto: entry.texto, grupos: entry.grupos },
        editions: [{ language: 'greek', source: { name: 'Corpus de prueba', attribution: 'Prueba' }, words: [
          word(7, 'G2962', 'κυρίῳ', 'Señor'), word(13, 'G5547', 'Χριστῷ', 'Cristo'),
        ] }],
      })
      window.readerForOwner('fixture-user')
    }, decision)
    const words = page.getByRole('button', { name: 'Estudiar palabra: Señor', exact: true })
    await words.first().tap()
    const card = page.getByRole('dialog')
    await card.getByText('Correspondencia revisada en este pasaje · RV1909').waitFor()
    assert.equal(await card.locator('[lang=grc]').textContent(), 'κυρίῳ')
    await card.getByRole('button', { name: 'Cerrar estudio de palabra' }).tap()
    await words.last().tap()
    await card.getByText('Variante textual', { exact: true }).waitFor()
    assert.equal(await card.getByText('Correspondencia revisada en este pasaje · RV1909').count(), 0)
    console.log('Filemón 1:20: la primera aparición de Señor tiene vínculo y la segunda muestra la variante')
  } finally {
    await page.close()
  }
}

async function checkStudyOnPhone(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 850 }, hasTouch: true, isMobile: true })
  await page.addInitScript(() => {
    const visible = Object.assign(new EventTarget(), { width: 390, height: 850, offsetLeft: 0, offsetTop: 0 })
    Object.defineProperty(window, 'visualViewport', { value: visible })
    window.setVisibleViewport = rect => {
      Object.assign(visible, rect)
      visible.dispatchEvent(new Event('resize'))
      visible.dispatchEvent(new Event('scroll'))
    }
  })
  const card = page.getByRole('dialog')
  const close = card.getByRole('button', { name: 'Cerrar estudio de palabra' })
  const isFitted = () => page.waitForFunction(() => {
    const dialog = document.querySelector('[role="dialog"]')
    const viewport = window.visualViewport
    if (!dialog) return false
    const box = dialog.getBoundingClientRect()
    const title = dialog.querySelector('h2').getBoundingClientRect()
    return box.height >= 175 && box.left >= viewport.offsetLeft && box.top >= viewport.offsetTop
      && box.right <= viewport.offsetLeft + viewport.width && box.bottom <= viewport.offsetTop + viewport.height
      && title.top >= box.top && title.bottom <= box.bottom
  })
  try {
    const body = html('oscuro').replace("window.readerForOwner('fixture-user');", '')
    await page.route('https://vida.test/**', route => route.fulfill({ contentType: 'text/html', body }))
    await page.goto('https://vida.test/biblia')
    await page.evaluate(() => {
      const fetch = window.fetch
      window.fetch = async url => {
        if (url.includes('/books.json')) return { ok: true, json: async () => ({ books: [{ id: '1KI', name: '1 Reyes', numberOfChapters: 1 }] }) }
        if (url.includes('/1KI/1.json')) return { ok: true, json: async () => ({ chapter: { content: [
          { type: 'verse', number: 2, content: ['Sus siervos piden que lo atienda y lo cuide.'] },
        ] } }) }
        return fetch(url)
      }
      const part = (lexicalId, surfaceForm, glossEs, transliteration, tokenKind = 'word') => ({ lexicalId, surfaceForm, glossEs, transliteration, tokenKind })
      const words = [
        { displayWordIndex: 3, surfaceForm: 'עֲבָדָ֗יו', glossEs: 'siervos + su (de él)', transliteration: "'a.va.Dav", morphemes: [part('H5650','עֲבָדָ֗י','siervos',"'a.va.Da"),part('H9023','ו','su (de él)','v','suffix')] },
        { displayWordIndex: 9, surfaceForm: 'וְעָֽמְדָה֙', transliteration: "ve.'a.me.Dah", morphemes: [part('H5975G','עָֽמְדָה֙','estar de pie',"'a.me.Dah")] },
        { displayWordIndex: 10, surfaceForm: 'לִפְנֵ֣י', transliteration: 'lif.Nei', morphemes: [part('H6440G','פְנֵ֣י','delante de','f.Nei')] },
        { displayWordIndex: 11, surfaceForm: 'הַמֶּ֔לֶךְ', transliteration: 'ha.Me.lekh', morphemes: [part('H4428G','מֶּ֔לֶךְ','rey','Me.lekh')] },
      ]
      require('@/app/actions/biblia-palabras').cargarPalabrasDelVersiculo = async () => ({ status: 'ready', editions: [{
        language: 'hebrew', originalText: 'עֲבָדָ֗יו בְתוּלָ֔ה וְעָֽמְדָה֙ לִפְנֵ֣י הַמֶּ֔לֶךְ', words,
        source: { name: 'Corpus de prueba', attribution: 'Prueba' },
      }] })
      window.readerForOwner('fixture-user')
    })
    const nearTop = page.getByRole('button', { name: 'Estudiar palabra: atienda', exact: true })
    await nearTop.waitFor()
    await nearTop.evaluate(word => {
      const top = Math.max(0, word.getBoundingClientRect().top - 4)
      window.setVisibleViewport({ height: Math.min(280, 850 - top), offsetTop: top })
    })
    await nearTop.tap()
    await card.getByText('Expresión del pasaje · Hebreo', { exact: true }).waitFor()
    await card.getByText('Estar al servicio del rey', { exact: false }).waitFor()
    await card.getByText("ve.'a.me.Dah lif.Nei ha.Me.lekh", { exact: false }).waitFor()
    await isFitted()
    await page.evaluate(() => window.setVisibleViewport({ width: 285, height: 260, offsetLeft: 50, offsetTop: 440 }))
    await isFitted()
    await page.evaluate(() => window.setVisibleViewport({ width: 280, height: 220, offsetLeft: 35, offsetTop: 15 }))
    await isFitted()
    await page.evaluate(() => window.setVisibleViewport({ width: 390, height: 850, offsetLeft: 0, offsetTop: 0 }))
    await close.tap()
    await page.getByRole('button', { name: 'Estudiar palabra: Sus', exact: true }).tap()
    await card.getByText('Traducción del léxico: su (de él)', { exact: true }).waitFor()
    await card.getByText('está al final de', { exact: false }).waitFor()
    await card.getByText('La palabra base significa «siervos»', { exact: false }).waitFor()
    await close.tap()
    await page.getByRole('button', { name: 'Estudiar palabra: piden', exact: true }).tap()
    const original = card.getByLabel('Texto original seleccionable')
    await original.waitFor()
    assert.match(await original.textContent(), /בְתוּלָ֔ה/)
    assert.equal(await original.getByRole('button', { name: 'Consultar בְתוּלָ֔ה' }).count(), 0)
    await original.getByRole('button', { name: 'Consultar הַמֶּ֔לֶךְ' }).tap()
    await card.getByRole('region', { name: 'Ficha del término original' }).getByText('Traducción del léxico: rey').waitFor()
    console.log('1 Reyes: expresión, posesivo, original completo y ficha contenida al cambiar el área visible')
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.VIDA_CHROMIUM_PATH, args: ['--no-sandbox'] })
  try {
    for (const width of [320, 390, 820]) {
      for (const theme of ['claro', 'oscuro', 'sepia']) {
        const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
        try {
          await checkCard(page, theme, width)
        } finally {
          await page.close()
        }
      }
    }
    await checkPhilemon(browser)
    await checkStudyOnPhone(browser)
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error); process.exitCode = 1 })
