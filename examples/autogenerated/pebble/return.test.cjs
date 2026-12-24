// Touch regressions for the map, the pair continuation and Pip's prompts.
const {chromium} = require('playwright')
const {test, before, after} = require('node:test')
const assert = require('node:assert/strict')
const {isAbsolute} = require('node:path')
const {pathToFileURL} = require('node:url')

const html = process.argv[2]
assert.ok(html && isAbsolute(html) && isAbsolute(process.env.CHROMIUM))
let browser
before(async () => {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM, args:['--disable-gpu']})
})
after(async () => browser?.close())

async function open_game(t, deny_storage=false) {
  const page = await browser.newPage({
    viewport:{width:360,height:720}, isMobile:true, hasTouch:true, reducedMotion:'reduce'
  })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  if (deny_storage) await page.addInitScript(() => {
    function denied() { throw new DOMException('Storage unavailable', 'SecurityError') }
    Storage.prototype.getItem = denied
    Storage.prototype.setItem = denied
  })
  await page.goto(pathToFileURL(html).href)
  const ui = selector => page.locator(selector)
  const points = ui('#points button')
  const tap = i => points.nth(i).tap()
  const board = () => points.evaluateAll(buttons => buttons.map(button =>
    button.querySelector('.stone.B:not(.vanish)') ? 'B' : button.querySelector('.stone.W:not(.vanish)') ? 'W' : '.'
  ).join(''))
  async function chapter(title) {
    await ui('#open').tap()
    await ui('.chapter').filter({hasText:title}).tap()
    assert.equal(await ui('h1').innerText(), title)
  }
  return {page, ui, tap, board, chapter}
}

test('#1 lessons leave a match and its one undo intact until a confirmed reset', async t => {
  const {page, ui, tap, board, chapter} = await open_game(t)
  async function play() {
    await ui('#open').tap()
    await ui('#together').tap()
  }
  async function check(position, turn, undo) {
    assert.equal(await board(), position.padEnd(25,'.'))
    assert.equal(await ui('#task').innerText(), turn+' to play')
    assert.equal(await ui('#help').isVisible(), undo)
    if (undo) assert.equal(await ui('#help').innerText(), 'Undo')
  }
  await play()
  await tap(0)
  await tap(22)
  const pair = 'B'+'.'.repeat(21)+'W'
  await ui('#open').tap()
  await ui('#dismiss').tap()
  await check(pair, 'Black', true)
  await chapter('Side by side')
  await play()
  await check(pair, 'Black', true)
  await ui('#help').tap()
  await check('B', 'White', false)
  await chapter('Side by side')
  await tap(13)
  await ui('#next').tap()
  await play()
  await check('B', 'White', false)
  await tap(4)
  await ui('#again').tap()
  await ui('#keep').tap()
  await check('B...W', 'Black', true)
  await ui('#again').tap()
  await ui('#clear').tap()
  await check('', 'Black', false)
  await tap(12)
  await chapter('Catch a pair')
  await play()
  await check('.'.repeat(12)+'B', 'White', true)
  await page.reload()
  await play()
  await check('', 'Black', false)
})

for (const first of [3,7]) {
  for (const route of ['map','Next','reload']) {
    test('#2 keep the first move at '+first+' through '+route, async t => {
      const {page, ui, tap, board, chapter} = await open_game(t, route!=='reload')
      await chapter('Catch a pair')
      await tap(3)
      await tap(7)
      await ui('#next').tap()
      await tap(first)
      const chosen = await board()
      assert.equal(chosen[first], 'B')
      if (route==='map') await chapter('Catch a pair')
      else if (route==='Next') await ui('#next').tap()
      else await page.reload()
      assert.equal(await board(), chosen)
      assert.match(await ui('#bubble').innerText(), /White skips/)
      await tap(first===3 ? 7 : 3)
      assert.ok(await ui('#next').isVisible())
      assert.ok(!(await board()).includes('W'))
    })
  }
}

test('#2 reject a stored diagram with both openings filled', async t => {
  const {page, ui, tap, board} = await open_game(t)
  await page.evaluate(() => {
    localStorage.setItem('pip.1.step', '22')
    localStorage.setItem('pip.1.pair', 'BWWB..BB'.padEnd(25,'.'))
  })
  await page.reload()
  assert.equal(await board(), 'BWW...BB'.padEnd(25,'.'))
  await tap(3)
  assert.ok(await ui('#next').isVisible())
  assert.ok(!(await board()).includes('W'))
})

for (const openings of [[21],[3,7],[7,3]]) {
  test('#3 count White’s openings at '+openings+' after tapping Black and White', async t => {
    const {ui, tap, board, chapter} = await open_game(t)
    const pair = openings.length===2
    await chapter(pair ? 'Catch a pair' : 'Room to breathe')
    if (!pair) {
      for (const moves of [[17,11,7,13],[14,4,8],[21,15]]) {
        for (const p of moves) await tap(p)
        await ui('#next').tap()
      }
    }
    const initial = await board()
    for (const p of pair ? [0,1,2] : [15,20]) {
      await tap(p)
      const words = await ui('#bubble').innerText()
      if (initial[p]==='B') assert.match(words, /Black.*beside White/)
      else {
        assert.match(words, /empty spot beside White/)
        assert.doesNotMatch(words, /Black/)
      }
      assert.equal(await board(), initial)
      assert.equal(await ui('#points .mark').count(), 0)
      assert.ok(!await ui('#next').isVisible())
    }
    for (const p of openings) await tap(p)
    assert.ok(await ui('#next').isVisible())
    assert.equal(await board(), initial)
    assert.equal(await ui('#points .mark').count(), openings.length)
  })
}
