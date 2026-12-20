const assert = require('node:assert/strict')
const fs = require('node:fs')
const validate = require('./validate.cjs')
const {position, solutions, pair_boards} = globalThis.Lessons
const text = fs.readFileSync(__dirname+'/course.tsv','utf8')
const course = validate(text)

const close = course[21], finish = course[22]
const before = position(close)
assert.deepEqual(solutions(close,before), [3,7])
const candidates = pair_boards(close)
for (const [first,last] of [[3,7],[7,3]]) {
  const after = Stones.play(before,first,'B')
  assert.deepEqual(after.captured, [])
  assert.ok(candidates.includes(after.board))
  assert.deepEqual(solutions(finish,after.board), [last])
  assert.deepEqual(Stones.play(after.board,last,'B').captured.sort(), [1,2])
}

function reject(row, changes, reason) {
  const lines = text.split('\n')
  const fields = lines[row-1].split('\t')
  for (const [field,value] of Object.entries(changes)) fields[field] = value
  lines[row-1] = fields.join('\t')
  assert.throws(() => validate(lines.join('\n')), new RegExp('^Error: row '+row+': .*'+reason))
}

// The two original failures each keep the same row and column counts.
reject(2, {4:'8,12'}, 'point 12 occurs more than once')
reject(1, {2:'25'}, 'focus must be a point')
for (const token of ['8,','8,,9','8.0',' 8','-1','25','8x','0x8'])
  reject(2, {4:token}, 'White must be a point')
reject(2, {3:'12,12'}, 'point 12 occurs more than once')
reject(1, {2:'-'}, 'empty focus')
reject(2, {2:'12'}, 'empty focus')
reject(9, {2:'11'}, 'stone at the focus')
reject(13, {2:'15'}, 'white focus')
reject(17, {2:'7'}, 'black focus')
reject(3, {1:'unknown'}, 'unknown goal')
reject(1, {3:'0',4:'1,5'}, 'no liberties')
reject(1, {4:'7,11,13,17'}, 'no legal solution') // The star is empty but suicidal.
reject(7, {3:'0,24'}, 'no legal solution')
reject(13, {3:''}, 'no legal solution')
reject(23, {3:'0,6,7,24'}, 'replay diagram')
console.log('PASS course, both pair orders and invalid diagram checks')
