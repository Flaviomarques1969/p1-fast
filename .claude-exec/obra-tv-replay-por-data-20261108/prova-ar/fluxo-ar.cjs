// caminho completo na janela de escolha: modo = 'volta' ou 'trecho'
const { chromium } = require('playwright')
const SP = __dirname, modo = process.argv[2] || 'volta', voltaComp = process.argv[3] || 'V3'
;(async () => {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9340')
  const page = await browser.contexts()[0].newPage()
  await page.setViewportSize({ width: 1920, height: 1080 })
  const erros = []
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erros.push(m.type() + ': ' + m.text()) })
  page.on('pageerror', e => erros.push('PAGEERROR: ' + e.message))
  const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a)
  const resumo = () => page.evaluate(() => document.querySelector('[data-rpe-resumo]').innerText.replace(/\n/g, ' / '))
  try {
    await page.goto('https://p1box.vercel.app/tv/?tv=1', { waitUntil: 'domcontentloaded', timeout: 90000 })
    await page.waitForSelector('#cb-live-selo', { timeout: 60000 }); await page.waitForTimeout(3000)
    await page.click('#cb-live-selo'); await page.waitForSelector('.rpe-lista button.rpe-bt'); await page.waitForTimeout(1500)
    await page.locator('.rpe-lista button.rpe-bt', { hasText: '11h19' }).click()
    await page.waitForSelector('.rpe-voltas button.rpe-bt', { timeout: 30000 })
    await page.locator('[data-rpe-tocar] .rpe-voltas button.rpe-bt', { hasText: 'V2' }).click(); await page.waitForTimeout(500)
    if (modo === 'trecho') {
      const trs = await page.$$eval('[data-rpe-tocar] .rpe-trechos button.rpe-bt', bs => bs.map(b => b.innerText.replace(/\n/g, ' ')))
      log('trechos da V2:', trs.length, JSON.stringify(trs.slice(0, 12)))
      await page.locator('[data-rpe-tocar] .rpe-trechos button.rpe-bt').nth(2).click(); await page.waitForTimeout(500)
    }
    log('depois de escolher o que tocar:', await resumo())
    await page.waitForSelector('[data-rpe-comp] .rpe-voltas button.rpe-bt', { timeout: 30000 })
    const comp = await page.$$eval('[data-rpe-comp] .rpe-voltas button.rpe-bt', bs => bs.map(b => b.innerText.replace(/\n/g, ' ') + (b.disabled ? ' [bloqueada: ' + b.title + ']' : '')))
    log('opções de comparação:', JSON.stringify(comp))
    await page.locator('[data-rpe-comp] .rpe-voltas button.rpe-bt', { hasText: voltaComp }).click(); await page.waitForTimeout(500)
    log('com comparação:', await resumo())
    await page.screenshot({ path: SP + '/04-' + modo + '-escolhida.png' })
    // tentativa de comparar a mesma coisa consigo mesma (V2 com V2) deve ficar bloqueada ou com motivo
    const v2 = await page.$eval('[data-rpe-comp] .rpe-voltas button.rpe-bt:nth-child(2)', b => ({ t: b.innerText.replace(/\n/g, ' '), dis: b.disabled, title: b.title }))
    log('controle (V2 consigo mesma):', JSON.stringify(v2))
    await Promise.all([page.waitForNavigation({ timeout: 30000 }), page.click('[data-acao="replay"]')])
    log('URL do replay:', page.url().split('?')[1])
    await page.waitForTimeout(9000)
    await page.screenshot({ path: SP + '/05-' + modo + '-replay.png' })
    const tela = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').match(/COMPARANDO[^·]{0,80}(·[^·]{0,40}){0,3}/i))
    log('selo de comparação na tela:', JSON.stringify(tela && tela[0]))
    // velocidade e pausa: os botões da barra
    const bts = await page.$$eval('button', bs => bs.filter(b => b.offsetParent && /vel|×|pausa|Escolher|tocar/i.test((b.title || '') + b.innerText)).map(b => (b.title || '') + ' | ' + b.innerText.replace(/\n/g, ' ')).slice(0, 12))
    log('botões do replay:', JSON.stringify(bts))
  } catch (e) { log('ERRO:', e.message.split('\n').slice(0, 6).join(' | ')) }
  log('CONSOLE (' + erros.length + '): ' + [...new Set(erros)].join(' || ').slice(0, 1500))
  await Promise.race([page.close(), new Promise(r => setTimeout(r, 8000))]); await browser.close().catch(() => {}); process.exit(0)
})()
