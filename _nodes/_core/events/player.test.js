const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../../../scripts/lib/ts-require')
const ev = require('./player.ts')
const { toEnumString } = require('../enum-utils.ts')

test('OnPlayerDied が定義されている', () => {
  const n = ev.OnPlayerDied
  assert.equal(n.id, 'OnPlayerDied')
  assert.deepEqual(n.completionOutputs, [])
  assert.deepEqual(Object.keys(n.inputs), ['world'])
  assert.deepEqual(Object.keys(n.outputs), ['cause', 'in_raid', 'killer', 'player'])
})

test('OnPlayerDied は他のイベントノードと同じ見た目を持つ', () => {
  const n = ev.OnPlayerDied
  assert.equal(n.icon, 'bolt')
  assert.equal(n.defaultStyle.color, '#25567D')
})

test('DamageCause をライブラリenumから文字列化する', () => {
  assert.equal(toEnumString('DamageCause', 5), 'Fall')
  assert.equal(toEnumString('DamageCause', 9), 'Drowning')
  assert.equal(toEnumString('DamageCause', 2), 'EntityAttack')
})

test('未知のDamageCause値はそのまま文字列化する', () => {
  assert.equal(toEnumString('DamageCause', 99999), '99999')
})

test('DamageCauseの対応表は手書きせずライブラリenumから作る', () => {
  const { DamageCause } = require('socket-be')
  // ライブラリ側の全数値が引ける（手書きの取りこぼしが無い）
  for (const [name, value] of Object.entries(DamageCause)) {
    if (typeof value !== 'number') continue
    assert.equal(toEnumString('DamageCause', value), name, `DamageCause.${name} が引けない`)
  }
})
