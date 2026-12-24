// Check the candidate file before it replaces the installed table or enters a page.
const fs = require('node:fs')
require('../first-stones/rules.js')
require('./lessons.js')
const {parse_course, position, solutions, pair_boards} = globalThis.Lessons
const {group} = globalThis.Stones

function validate(text) {
  const course = parse_course(text)
  if (course.length !== 24) throw Error('expected 24 rows, got '+course.length)

  course.forEach((step, index) => {
    const fail = reason => { throw Error('row '+(index+1)+': '+reason) }
    const {goal, focus, black, white} = step
    if (![step.title,step.ask,step.notice].every(s => s.trim())) fail('missing lesson text')

    // Check the raw lists first. Rendering a board can hide overlaps and duplicates.
    const occupied = new Set()
    for (const point of [...black, ...white]) {
      if (occupied.has(point)) fail('point '+point+' occurs more than once')
      occupied.add(point)
    }
    const diagram = position(step)
    for (const point of occupied) {
      if (!group(diagram,point).liberties.length) fail('stone at '+point+' has no liberties')
    }

    switch (goal) {
      case 'any': case 'corner': case 'bridge':
        if (focus !== null) fail(goal+' expects "-" for focus')
        if (goal==='bridge' && (black.length!==2 || group(diagram,black[0]).stones.length!==1))
          fail('bridge requires two separate black stones')
        break
      case 'star':
        if (diagram[focus]!=='.') fail('star needs an empty focus')
        break
      case 'beside': case 'rescue':
        if (diagram[focus]!=='B') fail(goal+' needs a black focus')
        break
      case 'find':
        if (!occupied.has(focus)) fail('find needs a stone at the focus')
        break
      case 'capture': case 'close': case 'finish':
        if (diagram[focus]!=='W') fail(goal+' needs a white focus')
        break
      default: fail('unknown goal '+goal)
    }

    const answers = solutions(step,diagram)
    if (!answers.length) fail('no legal solution for '+goal)
    if (goal==='close') {
      const pair = group(diagram,focus)
      if (pair.stones.length!==2 || pair.liberties.length!==2 || answers.length!==2)
        fail('close needs a white pair with two playable openings')
      if (course[index+1]?.goal!=='finish') fail('close must lead to finish')
    }
    if (goal==='finish') {
      const close = course[index-1]
      if (close?.goal!=='close' || close.focus!==focus) fail('finish must follow close on the same pair')
      const candidates = pair_boards(close)
      if (!candidates.includes(diagram)) fail('replay diagram is not a continuation of close')
      for (const candidate of candidates) {
        if (!solutions(step,candidate).length) fail('cannot capture the pair after one choice of opening')
      }
    }
  })
  return course
}

module.exports = validate
if (require.main === module) {
  const path = process.argv[2]
  try {
    const course = validate(fs.readFileSync(path,'utf8'))
    console.log('PASS', course.length, 'lesson diagrams and both pair continuations')
  } catch (error) {
    console.error('FAIL', path, error.message)
    process.exitCode = 1
  }
}
