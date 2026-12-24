'use strict'
// The board and the course validator use the same goals and checked Idriç kernel.
globalThis.Lessons = (() => {
  const points = Array.from({length:25}, (_,i) => i)
  const row = i => Math.floor(i / 5)
  const column = i => i % 5
  function distance(a,b) {
    return Math.abs(row(a)-row(b)) + Math.abs(column(a)-column(b))
  }

  function parse_course(text) {
    return text.replace(/\r?\n$/, '').split(/\r?\n/).map((line, index) => {
      const fields = line.split('\t')
      if (fields.length !== 8) throw Error('row '+(index+1)+': expected eight fields')
      const [title, goal, focus, black, white, hints, ask, notice] = fields
      function point(value, label) {
        if (!/^(?:[0-9]|1[0-9]|2[0-4])$/.test(value)) {
          throw Error('row '+(index+1)+': '+label+' must be a point from 0 to 24, got "'+value+'"')
        }
        return Number(value)
      }
      const list = (field, color) => field ? field.split(',').map(token => point(token, color)) : []
      if (!['stars','try'].includes(hints)) throw Error('row '+(index+1)+': expected stars or try')
      return {title, goal, focus:focus==='-' ? null : point(focus,'focus'),
              black:list(black,'Black'), white:list(white,'White'), guided:hints==='stars', ask, notice}
    })
  }

  function position(step) {
    return points.map(i => step.black.includes(i) ? 'B' : step.white.includes(i) ? 'W' : '.').join('')
  }

  // All acceptable choices are derived before any stars are drawn.
  function solutions(step,diagram) {
    const {goal,focus,black} = step
    if (goal==='find') return Stones.group(diagram,focus).liberties
    return points.filter(i => {
      if (diagram[i] !== '.') return false
      if (goal==='star' && focus!==i) return false
      if (goal==='corner' && ![0,4,20,24].includes(i)) return false
      if (goal==='beside' && distance(i,focus)!==1) return false
      const move = Stones.play(diagram,i,'B')
      if (!move) return false
      switch (goal) {
        case 'capture': case 'finish': return move.captured.includes(focus)
        case 'bridge': return black.every(p => Stones.group(move.board,i).stones.includes(p))
        case 'rescue': {
          const saved = Stones.group(move.board,focus)
          return saved.stones.includes(i) && saved.liberties.length > 1
        }
        case 'close': return Stones.group(move.board,focus).liberties.length===1 && !move.captured.length
        case 'any': case 'corner': case 'beside': case 'star': return true
        default: return false
      }
    })
  }

  function pair_boards(close) {
    const diagram = position(close)
    return solutions(close, diagram).map(i => Stones.play(diagram, i, 'B').board)
  }

  return {parse_course, position, solutions, pair_boards, points, distance, row, column}
})()
