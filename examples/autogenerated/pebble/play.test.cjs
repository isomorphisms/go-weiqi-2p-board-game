// Browser contract test. Pass the absolute assembled index.html as argv[2].
// CHROMIUM selects a local browser. No lesson table or game internals are read.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const {isAbsolute} = require('node:path')
const {pathToFileURL} = require('node:url')

const html = process.argv[2]
assert.ok(html && isAbsolute(html), 'An absolute path to the assembled page is required')
assert.ok(process.env.CHROMIUM && isAbsolute(process.env.CHROMIUM), 'Set CHROMIUM to the absolute browser path')

// Explicit examples keep the expected move independent of the hint logic.
// Coordinates run left to right, beginning at 0 in the upper-left corner.
function answers(alternate) {
  return [
    [12], [16], [alternate ? 24 : 10], [alternate ? 4 : 20],
    [13], [alternate ? 3 : 9], [11], [alternate ? 13 : 17],
    [17, 11, 7, 13], [14, 4, 8], [21, 15], [21],
    [21], [9], [15], [13],
    [13], [5], [21], [3],
    [3, 7], [alternate ? 7 : 3], [alternate ? 3 : 7], [18]
  ]
}

const initial_stars = new Set([1, 2, 5, 9, 13, 17])
const marking = new Set([9, 10, 11, 12, 21])
const captures = new Set([13, 14, 15, 16, 23, 24])
const wrong = new Map([
  [1, 0], [2, 12], [3, 8], [4, 7], [6, 12], [7, 10], [8, 6],
  [9, 6], [11, 16], [12, 15], [13, 16], [15, 16], [16, 18],
  [17, 18], [18, 1], [20, 4], [21, 8], [22, 8], [23, 8], [24, 13]
])

async function walk(browser, alternate) {
  const viewport = alternate ? {width: 320, height: 568} : {width: 390, height: 844}
  const page = await browser.newPage({viewport, isMobile: true, hasTouch: true, reducedMotion: 'reduce'})
  page.setDefaultTimeout(3000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith('file:') && !request.url().startsWith('data:')) errors.push(request.url())
  })
  await page.addInitScript(() => {
    window.voice_log = []
    window.PebbleVoice = {
      say: text => window.voice_log.push(text),
      stop: () => window.voice_log.push(null),
      status: () => 'ready'
    }
  })
  const ui = selector => page.locator(selector)
  const points = ui('#points button')
  const point = index => points.nth(index)
  const tap = index => point(index).tap()
  const notice = () => ui('#bubble').innerText()
  const board = () => points.evaluateAll(buttons => buttons.map(button =>
    button.querySelector('.stone.B:not(.vanish)') ? 'B' : button.querySelector('.stone.W:not(.vanish)') ? 'W' : '.'
  ).join(''))
  const next = ui('#next')
  const shown = selector => ui(selector).waitFor({state:'visible'})
  const hide = selector => ui(selector).waitFor({state:'hidden'})
  let current = 'launch'

  async function incorrect(index) {
    const before = await board()
    const prompt = await notice()
    await tap(index)
    assert.notEqual(await notice(), prompt, 'an incorrect tap needs a specific response')
    assert.equal(await board(), before, 'a retry must preserve the stones')
    assert.ok(!await next.isVisible(), 'an incorrect tap cannot finish the exercise')
  }

  try {
    await page.goto(pathToFileURL(html).href)
    await shown('#points button:first-child')
    assert.equal(await points.count(), 25)
    assert.equal(await board(), '.'.repeat(25))
    assert.ok(await notice())
    assert.ok(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'horizontal overflow')
    const first = await point(0).boundingBox()
    const second = await point(1).boundingBox()
    const below = await point(5).boundingBox()
    const x = (first.x + second.x + first.width) / 2
    const y = (first.y + below.y + first.height) / 2
    const prompt = await notice()
    await page.touchscreen.tap(x, y)
    assert.equal(await board(), '.'.repeat(25))
    assert.notEqual(await notice(), prompt, 'tap in a square needs guidance')
    await ui('#again').tap()

    // Check the speech bridge through visible controls, including muting.
    await ui('#voice').tap()
    await ui('#voice').tap()
    const speech = await page.evaluate(() => window.voice_log)
    assert.ok(speech.some(text => typeof text === 'string' && text.trim()), 'no speech submitted')
    assert.ok(speech.includes(null), 'missing stop on mute')

    for (const [zero, choices] of answers(alternate).entries()) {
      current = zero + 1
      await hide('#next')
      if (alternate && current === 15) await page.setViewportSize({width: 960, height: 600})
      if (alternate && current === 18) await page.setViewportSize(viewport)
      assert.equal(await points.count(), 25)
      assert.ok(await notice())
      if (initial_stars.has(current)) await ui('#points .guide').first().waitFor({state:'visible'})
      if (current === 3 || current === 14) assert.equal(await ui('#points .guide').count(), 0)
      if (current === 14 && !alternate) {
        await ui('#help').tap()
        await shown('#points .guide')
        assert.equal((await board())[9], '.', 'hint must leave the point empty')
      }
      if (wrong.has(current) && !alternate) await incorrect(wrong.get(current))
      if (current === 9 && !alternate) {
        await tap(11)
        assert.equal(await ui('#points .mark').count(), 1)
        await ui('#again').tap()
        assert.equal(await ui('#points .mark').count(), 0)
      }
      const before = await board()
      if (current === 23) {
        assert.equal(before[alternate ? 7 : 3], 'B', 'previous choice should carry forward')
        assert.equal(before[choices[0]], '.')
      }
      for (const [n, target] of choices.entries()) {
        await tap(target)
        if (n + 1 < choices.length) {
          assert.equal(await ui('#points .mark').count(), n + 1)
          assert.ok(!await next.isVisible(), 'some liberties remain')
        }
      }
      await shown('#next')
      const after = await board()
      if (marking.has(current)) assert.equal(after, before, 'counting must not place stones')
      else assert.equal(after[choices[0]], 'B', 'correct move did not place a black stone')
      if (captures.has(current)) assert.ok(!after.includes('W'), 'captured stones remain')
      if (current === 22) assert.equal(after.slice(1,3), 'WW', 'first move captured the pair too early')
      if (current < 24) await next.tap()
    }

    current = 'two players'
    await ui('#open').tap()
    await ui('#together').tap()
    await hide('#lessons')
    assert.equal(await board(), '.'.repeat(25))
    await tap(1)
    assert.equal((await board())[1], 'B')
    await tap(1)
    await tap(0)
    assert.equal((await board()).slice(0,2), 'WB', 'occupied point used up a turn')
    await ui('#again').tap()
    await ui('#keep').tap()
    assert.equal((await board()).slice(0,2), 'WB', 'cancelled reset changed the game')
    await tap(5)
    assert.equal(await board(), '.B...B' + '.'.repeat(19), 'Black should capture White at the corner')
    await shown('#next')
    assert.deepEqual(errors, [])
    console.log('PASS', viewport.width, '24 lessons and two-player corner capture')
  } catch (error) {
    console.error('FAIL', viewport.width, 'step', current, await notice().catch(() => ''), await board().catch(() => ''), errors)
    throw error
  } finally {
    await page.close()
  }
}

async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM, headless:true, args:['--disable-gpu']})
  try {
    await walk(browser, false)
    await walk(browser, true)
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
