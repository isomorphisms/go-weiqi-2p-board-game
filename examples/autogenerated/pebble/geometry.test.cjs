// Run on the actual page embedded in the Android package.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')
const {isAbsolute} = require('node:path')

async function run() {
  const html = process.argv[2]
  assert.ok(isAbsolute(html) && isAbsolute(process.env.CHROMIUM))
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
  try {
    const page = await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce'})
    const errors = []
    page.on('pageerror',e => errors.push(e.message))
    page.on('console',m => { if (m.type()==='error') errors.push(m.text()) })
    await page.goto(pathToFileURL(html).href)
    for (const [width,height] of [[320,568],[360,640],[390,844],[412,891],[768,1024],[1100,740]]) {
      await page.setViewportSize({width,height})
      const report = await page.evaluate(() => {
        const click = id => document.getElementById(id).click()
        const buttons = document.querySelectorAll('.point')
        const answers = [[12],[16],[14],[0],[13],[7],[11],[17],[7,11,17,13],[4,8,14],
          [21,15],[21],[21],[9],[15],[13],[13],[5],[21],[3],[3,7],[7],[3],[18]]
        const counts = [1,1,1,4,1,4,1,2,4,3,2,1,1,1,1,1,1,1,1,1,2,2,1,1]
        let measured = 0, worst = 0, overflow = 0
        function check_layout() {
          const line = document.querySelector('#board').getBoundingClientRect()
          const bottom = document.querySelector('footer').getBoundingClientRect().bottom
          overflow = Math.max(overflow, bottom+4-innerHeight, document.documentElement.scrollWidth-innerWidth)
          buttons.forEach((button,i) => {
            for (const part of button.querySelectorAll('.guide svg,.mark svg,.stone:not(.vanish),.air')) {
              const r = part.getBoundingClientRect()
              const dx = (r.left+r.width/2)-(line.left+line.width*(.108+.196*(i%5)))
              const dy = (r.top+r.height/2)-(line.top+line.height*(.108+.196*Math.floor(i/5)))
              measured++
              worst = Math.max(worst,Math.abs(dx),Math.abs(dy))
            }
          })
        }
        click('open')
        document.querySelector('.chapter').click()
        for (const [n,moves] of answers.entries()) {
          check_layout()
          if (!document.querySelector('.guide')) click('help')
          const hints = [...document.querySelectorAll('.guide')]
          if (hints.length!==counts[n]) throw Error('Bad hint count at step '+(n+1))
          check_layout()
          for (const target of moves) {
            buttons[target].click()
            check_layout()
          }
          if (document.querySelector('#next').hidden) throw Error('Could not finish step '+(n+1))
          if (n<23) click('next')
        }
        return {width:innerWidth,height:innerHeight,measured,worst,overflow}
      })
      console.log(report)
      assert.ok(report.measured>200 && report.worst<=1, 'visually displaced stone or hint')
      assert.ok(report.overflow<=1, 'controls outside screen')
    }
    await page.setViewportSize({width:360,height:720})
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.locator('.point').nth(12).tap()
    await page.reload()
    assert.equal(await page.locator('.point').nth(16).locator('.guide').count(),1)
    await page.locator('#open').tap()
    await page.locator('.chapter').nth(3).tap()
    await page.locator('.point').nth(21).tap()
    await page.locator('#next').tap()
    await page.locator('.point').nth(8).tap()
    assert.match(await page.locator('#bubble').innerText(),/diagonal/)
    assert.equal(await page.locator('.still_open').count(),1)
    await page.locator('.point').nth(8).tap()
    assert.equal(await page.locator('.guide').count(),1)
    assert.equal(await page.locator('.stone').count(),2)
    await page.locator('.point').nth(9).tap()
    assert.equal(await page.locator('.still_open').count(),0)
    assert.deepEqual(errors,[])
    console.log('PASS placement, progress on reload, diagonal preview and assisted retry')
  } finally {
    await browser.close()
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
