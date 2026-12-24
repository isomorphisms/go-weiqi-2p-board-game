// Exercise the assembled page against the Android bridge contract, without a speech engine.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const {isAbsolute} = require('node:path')
const {pathToFileURL} = require('node:url')

async function main() {
  const html = process.argv[2]
  assert.ok(html && isAbsolute(html), 'Pass the absolute assembled index.html path')
  assert.ok(process.env.CHROMIUM && isAbsolute(process.env.CHROMIUM), 'Set CHROMIUM to the browser path')
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM, headless:true, args:['--disable-gpu']})
  try {
    const page = await browser.newPage({viewport:{width:360,height:780},isMobile:true,hasTouch:true})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.clock.install()
    await page.addInitScript(() => {
      window.bridge = {state:'waiting', requests:[], checks:0, stops:0}
      window.PebbleVoice = {
        say(text) {
          if (bridge.state==='reject') throw new Error('Speech service unavailable')
          if (bridge.state==='refuse') return false
          bridge.requests.push(text)
        },
        stop() { bridge.stops++ },
        status() {
          bridge.checks++
          return ['reject','refuse'].includes(bridge.state) ? 'ready' : bridge.state
        }
      }
    })
    const tap = selector => page.locator(selector).tap()
    const note = page.locator('#audio_note')
    const tick = ms => page.clock.runFor(ms)
    const state = value => page.evaluate(value => bridge.state=value, value)
    const checks = () => page.evaluate(() => bridge.checks)
    const request = async value => {
      await state(value)
      await tap('#bubble')
    }
    const fail = async expected => {
      await state('missing')
      await tick(600)
      assert.equal(await note.isVisible(),expected,'feedback must belong to the current request')
    }

    await page.goto(pathToFileURL(html).href)
    await request('waiting')
    await tick(7900)
    assert.ok(!await note.isVisible())
    await fail(true) // The worker times out after eight seconds. No second tap.
    assert.ok(await note.innerText())
    await tick(3100)
    assert.ok(!await note.isVisible())

    await request('waiting')
    const requests = await page.evaluate(() => bridge.requests.length)
    await tick(600)
    await state('ready')
    await tick(600)
    assert.ok(!await note.isVisible())
    assert.equal(await page.evaluate(() => bridge.requests.length),requests,'Android already holds the queued line')
    await fail(true) // The engine accepted the line and then reported a synthesis error.
    await request('ready')
    await tick(1200)
    await fail(true)
    await request('ready')
    await tick(35000)
    const settled = await checks()
    await tick(5000)
    assert.equal(await checks(),settled,'successful playback must not leave a permanent poll')
    assert.ok(!await note.isVisible())

    await request('waiting')
    await tick(10500)
    assert.ok(await note.isVisible(),'a stalled service also needs feedback')
    await request('waiting')
    await tap('#voice') // mute
    await fail(false)
    assert.ok(await page.evaluate(() => bridge.stops>0))
    await tap('#voice') // explicit unmute with no offline voice
    assert.ok(await note.isVisible())
    for (const reason of ['reject','refuse']) {
      await tick(3100)
      await request(reason)
      assert.ok(await note.isVisible())
    }
    await request('waiting')
    await tap('#open')
    await tap('#chapters button:nth-child(2)')
    await fail(false)
    await request('ready')
    await tap('#points button:nth-child(14)')
    await fail(false)
    await request('waiting')
    await tap('#next')
    await fail(false)
    await request('waiting')
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
    await fail(false)
    await request('waiting')
    await page.evaluate(() => {
      Object.defineProperty(document,'hidden',{value:true,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))
      delete document.hidden
    })
    await fail(false)
    assert.deepEqual(errors,[])
    console.log('PASS explicit narration, initialization, synthesis failure and cancellation')
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode=1 })
