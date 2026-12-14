const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const { html } = require('./biblia-seleccion-continuidad.cjs')
const { chromium } = require(process.env.VIDA_PLAYWRIGHT_MODULE || 'playwright')

const editor = ts.transpileModule(fs.readFileSync('components/biblia/NotesEditingToolbar.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText
const bottomNav = ts.transpileModule(fs.readFileSync('components/layout/BottomNav.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
}).outputText

const palettes = {
  oscuro: { background: 'rgb(2, 6, 23)', text: [255, 255, 255], scheme: 'dark', nav: [2, 6, 23] },
  claro: { background: 'rgb(247, 247, 244)', text: [15, 23, 42], scheme: 'light', nav: [255, 255, 255] },
  sepia: { background: 'rgb(239, 229, 208)', text: [52, 41, 31], scheme: 'light', nav: [255, 250, 240] },
}

function fixture(mode) {
  return html(mode)
    .replace('<div id="root"></div>', '<main><div id="root"></div></main><div id="nav-root"></div>')
    .replace("window.readerForOwner('fixture-user');", `
      defs['@/app/actions/cuaderno-ai']=m=>m.exports={};
      defs['@/components/biblia/NotesEditingToolbar']=function(module,exports,require){${editor}\n};
      defs['@/components/notificaciones/useAttentionBadgeCount']=m=>m.exports={useAttentionBadgeCount:()=>2};
      defs['@/components/layout/BottomNav']=function(module,exports,require){${bottomNav}\n};
      require('react-dom/client').createRoot(document.getElementById('nav-root')).render(
        R.createElement(require('@/components/layout/BottomNav').default)
      );
      const notes = require('@/lib/biblia/notes-local');
      notes.guardarNotasBiblicasLocales([notes.crearNotaBiblicaLocal({
        titulo:'Nota de prueba', contenido:'# Un encabezado\\n\\nTexto de la nota', referencia:'Marcos 12:1'
      })], 'fixture-user');
      if (location.pathname === '/biblia') window.readerForOwner('fixture-user');
      else if (location.pathname.startsWith('/biblia/')) window.showNotes();
    `)
}

async function colors(locator, surface) {
  return locator.evaluate((element, surfaceColor) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d')
    const read = () => [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
    const style = getComputedStyle(element)
    context.fillStyle = surfaceColor
    context.fillRect(0, 0, 1, 1)
    context.fillStyle = style.backgroundColor
    context.fillRect(0, 0, 1, 1)
    const background = read()
    context.fillStyle = style.color
    context.fillRect(0, 0, 1, 1)
    return { text: read(), background }
  }, surface)
}

function luminance(channels) {
  const [r, g, b] = channels.map(value => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function checkContrast({ text, background }) {
  const [darker, lighter] = [luminance(text), luminance(background)].sort((a, b) => a - b)
  assert.ok((lighter + 0.05) / (darker + 0.05) >= 4.5, `${text} debe contrastar sobre ${background}`)
}

function checkText(actual, expected) {
  assert.ok(actual.every((channel, index) => Math.abs(channel - expected[index]) <= 1), `${actual} debe coincidir con ${expected}`)
}

async function testNotebook(page, path, mode) {
  const url = `https://vida.test${path}`
  await page.route(url, route => route.fulfill({ contentType: 'text/html', body: fixture(mode) }))
  await page.goto(url)
  if (path === '/biblia') await page.getByRole('button', { name: 'Notas', exact: true }).click()

  const editors = page.locator('.note-rich-editor')
  const title = page.getByPlaceholder('Título de la nota')
  const palette = palettes[mode]
  await editors.getByText('Texto de la nota', { exact: true }).waitFor()
  assert.equal(await title.inputValue(), 'Nota de prueba')

  const rail = page.locator('.vida-cuaderno-notas-cover')
  const actual = await rail.evaluate(element => ({
    page: getComputedStyle(document.body).backgroundColor,
    scheme: getComputedStyle(document.documentElement).colorScheme,
    plate: getComputedStyle(element).backgroundColor,
  }))
  assert.deepEqual(actual, { page: palette.background, scheme: palette.scheme, plate: palette.background })
  const navigation = page.getByRole('navigation', { name: 'Navegación principal' })
  const bar = page.locator('[data-bottom-nav-fixed]')
  await navigation.waitFor()
  await navigation.getByRole('link', { name: 'Avisos, 2 elementos requieren atención' }).waitFor()
  checkText((await colors(bar, 'transparent')).background, palette.nav)
  for (const element of [editors, editors.locator('h1'), title, page.getByPlaceholder('Buscar en todo el cuaderno')]) {
    checkText((await colors(element, palette.background)).text, palette.text)
  }

  const details = page.getByRole('button', { name: 'Detalles', exact: true })
  const preaching = page.getByRole('button', { name: 'Datos de predicación', exact: true })
  for (const control of [details, preaching, page.getByRole('button', { name: 'Edición', exact: true })]) {
    checkContrast(await colors(control, palette.background))
  }
  await details.click()
  const reference = page.getByRole('textbox', { name: 'Referencia bíblica' })
  await reference.waitFor()
  const field = await colors(reference, palette.background)
  checkContrast(field)
  if (mode === 'oscuro') checkText(field.text, palette.text)
  await preaching.click()
  await page.getByText('Usar como predicación', { exact: true }).waitFor()
  checkContrast(await colors(page.getByText('Usar como predicación', { exact: true }), palette.background))
  await page.getByRole('button', { name: 'Nueva nota', exact: true }).click()
  await title.fill('Nueva nota de contraste')
  await editors.fill('Un texto nuevo')
  checkText((await colors(editors, palette.background)).text, palette.text)
  assert.equal(await editors.innerText(), 'Un texto nuevo')
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.VIDA_CHROMIUM_PATH })
  try {
    for (const width of [390, 1024]) {
      for (const mode of Object.keys(palettes)) {
        for (const path of ['/biblia', '/biblia/notas', '/biblia/notas-offline']) {
          const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: width === 390 })
          try {
            await testNotebook(page, path, mode)
            console.log(`${width} · ${mode} · ${path}`)
          } finally {
            await page.close()
          }
        }
      }
    }
    const page = await browser.newPage()
    try {
      await page.route('https://vida.test/calendario', route => route.fulfill({ contentType: 'text/html', body: fixture('oscuro') }))
      await page.goto('https://vida.test/calendario')
      const active = page.getByRole('link', { name: 'Calendario' })
      assert.equal(await active.getAttribute('aria-current'), 'page')
      checkText((await colors(page.locator('[data-bottom-nav-fixed]'), 'transparent')).background, [255, 255, 255])
    } finally {
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
