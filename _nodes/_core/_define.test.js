const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../../scripts/lib/ts-require')
const { defineEventNode } = require('./_define')

test('イベントノードの定型部分を揃える', () => {
  const n = defineEventNode({
    id: 'OnDemo', event: 99,
    outputs: { a: { description: 'A' }, b: {} },
    emit: () => {},
  })
  assert.equal(n.id, 'OnDemo')
  assert.equal(n.displayName, 'OnDemo')
  assert.equal(n.menuDisplayName, 'OnDemo')
  assert.equal(n.icon, 'bolt')
  assert.equal(n.defaultStyle.color, '#25567D')
  assert.deepEqual(n.completionOutputs, [])
  assert.deepEqual(Object.keys(n.inputs), ['world'])
  assert.equal(n.inputs.world.description, 'World output from MinecraftConnect node')
  assert.deepEqual(Object.keys(n.outputs), ['a', 'b'])
  assert.equal(n.outputs.a.description, 'A')
})

test('出力の宣言順がそのままポート順になる', () => {
  const n = defineEventNode({
    id: 'OnOrder', event: 99,
    outputs: { z: {}, m: {}, a: {} },
    emit: () => {},
  })
  assert.deepEqual(Object.keys(n.outputs), ['z', 'm', 'a'])
})

test('description を指定すればそのまま載る', () => {
  const n = defineEventNode({
    id: 'OnDesc', event: 99, description: '説明文',
    outputs: { a: {} }, emit: () => {},
  })
  assert.equal(n.description, '説明文')
})

test('description 未指定なら持たない', () => {
  const n = defineEventNode({ id: 'OnNoDesc', event: 99, outputs: { a: {} }, emit: () => {} })
  assert.equal('description' in n, false)
})

test('未接続なら分かるエラーを投げる', () => {
  const n = defineEventNode({ id: 'OnX', event: 99, outputs: { a: {} }, emit: () => {} })
  assert.throws(
    () => n.run({}, { a: { next() {} } }, { onCleanup() {} }),
    /connect/i,
    '未接続時に Minecraft 接続を促すエラーが出ていない'
  )
})
