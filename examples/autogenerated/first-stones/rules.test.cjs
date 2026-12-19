// Check the actual JavaScript boundary used by the board. The tests construct
// inputs and expected outcomes without calling the kernel to find an answer.
const assert = require('node:assert/strict')
require(process.argv[2] || './rules.js')
const {group, play} = globalThis.Stones
const points = Array.from({length: 25}, (_, i) => i)
const empty = '.'.repeat(25)
const sort = values => [...values].sort((a, b) => a - b)
let groups = 0, moves = 0

function layout(color, own, opponents) {
  const opponent = color === 'B' ? 'W' : 'B'
  return points.map(i => own.includes(i) ? color : opponents.includes(i) ? opponent : '.').join('')
}

function check_group(board, point, stones, liberties) {
  const actual = group(board, point)
  assert.deepEqual(sort(actual.stones), sort(stones))
  assert.deepEqual(sort(actual.liberties), sort(liberties))
  groups++
}

function check_move(board, point, color, expected, removed = []) {
  const actual = play(board, point, color)
  if (expected === null) assert.equal(actual, null)
  else {
    assert.equal(actual.board, expected)
    assert.deepEqual(sort(actual.captured), sort(removed))
  }
  moves++
}

for (const value of [-1, 25, 1.5, '3', undefined, null, NaN, Infinity, 2n]) {
  check_group(empty, value, [], [])
  check_move(empty, value, 'B', null)
}
for (const value of [null, 0, 'b', 'Black', '.', 'BW']) check_move(empty, 0, value, null)
for (const board of [null, 9, '', empty.slice(1), empty + '.', 'X' + empty.slice(1)]) {
  check_group(board, 0, [], [])
  check_move(board, 0, 'B', null)
}
for (const color of ['B', 'W']) {
  const other = color === 'B' ? 'W' : 'B'
  for (const point of points) {
    check_group(empty, point, [], [])
    check_move(empty, point, color, layout(color, [point], []))
    const nearby = points.filter(p => Math.abs(p % 5 - point % 5) +
      Math.abs(Math.floor(p / 5) - Math.floor(point / 5)) === 1)
    // Try each arrangement of blockers around any isolated stone that is
    // still on the board. Check what each additional blocker does.
    for (let mask = 0; mask < (1 << nearby.length) - 1; mask++) {
      const blocked = nearby.filter((p, bit) => mask & (1 << bit))
      const free = nearby.filter(p => !blocked.includes(p))
      const board = layout(color, [point], blocked)
      check_group(board, point, [point], free)
      check_move(board, point, color, null)
      check_move(board, point, other, null)
      for (const target of free) {
        const caught = free.length === 1
        check_move(board, target, other,
          layout(color, caught ? [] : [point], [...blocked, target]), caught ? [point] : [])
      }
    }
    // A connected group of 24 with one internal or boundary liberty.
    const chain = points.filter(p => p !== point)
    const full = layout(color, chain, [])
    check_group(full, chain[0], chain, [point])
    check_move(full, point, color, null)
    check_move(full, point, other, layout(other, [point], []), chain)
  }
  // Mirrors and quarter turns expose accidental assumptions about corners.
  for (let face = 0; face < 8; face++) {
    function transform(point) {
      let x = point % 5, y = Math.floor(point / 5)
      if (face >= 4) x = 4 - x
      for (let turn = 0; turn < face % 4; turn++) [x, y] = [4 - y, x]
      return 5 * y + x
    }
    const at = (...indices) => indices.map(transform)
    const make = (own, opposing) => layout(color, own.map(transform), opposing.map(transform))
    check_group(make([0,6], []), transform(0), at(0), at(1,5))
    check_group(make([4,5], []), transform(4), at(4), at(3,9))
    check_group(make([0,1,5], []), transform(1), at(0,1,5), at(2,6,10))
    check_move(make([0,1,5], [2,10]), transform(6), other, make([], [2,6,10]), at(0,1,5))
    check_move(make([], [1,5]), transform(0), color, null)
    check_move(make([0], [2,5,6]), transform(1), color, null)
    check_move(make([0], [5]), transform(1), color, make([0,1], [5]))
    check_move(make([2,6,10], [1,5]), transform(0), color, make([0,2,6,10], []), at(1,5))
    check_move(make([2,6], [1,5]), transform(0), color, make([0,2,6], [5]), at(1))
  }
}
console.log('PASS', groups, 'group checks and', moves, 'move checks')
