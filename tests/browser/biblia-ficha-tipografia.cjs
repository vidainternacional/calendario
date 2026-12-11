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
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error); process.exitCode = 1 })
