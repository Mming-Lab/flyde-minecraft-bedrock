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

// ── エージェントノード ────────────────────────────────────────────

test('エージェントノードの定型部分を揃える', () => {
  const { defineAgentNode } = require('./_define')
  const n = defineAgentNode({ id: 'AgentDemo', run: async () => {} })
  assert.equal(n.id, 'AgentDemo')
  assert.equal(n.displayName, 'AgentDemo')
  assert.equal(n.icon, 'robot')
  assert.equal(n.defaultStyle.color, '#D83B01')
  assert.deepEqual(Object.keys(n.inputs), ['trigger'])
  assert.deepEqual(Object.keys(n.outputs), ['done'])
})

test('追加入力は trigger の後ろに並ぶ', () => {
  const { defineAgentNode } = require('./_define')
  const n = defineAgentNode({
    id: 'AgentDemo2',
    inputs: { slot: { description: 'S' }, amount: { description: 'A' } },
    run: async () => {},
  })
  assert.deepEqual(Object.keys(n.inputs), ['trigger', 'slot', 'amount'])
})

test('出力を指定すれば done を置き換える', () => {
  const { defineAgentNode } = require('./_define')
  const n = defineAgentNode({ id: 'AgentQ', outputs: { position: {} }, run: async () => {} })
  assert.deepEqual(Object.keys(n.outputs), ['position'])
})

test('方向の select は現行と同じ選択肢・同じ順序', () => {
  const { DIRECTION_OPTIONS, TURN_OPTIONS } = require('./_define')
  assert.deepEqual(DIRECTION_OPTIONS, [
    { label: 'Forward', value: 'forward' },
    { label: 'Back',    value: 'back' },
    { label: 'Left',    value: 'left' },
    { label: 'Right',   value: 'right' },
    { label: 'Up',      value: 'up' },
    { label: 'Down',    value: 'down' },
  ])
  assert.deepEqual(TURN_OPTIONS, [
    { label: 'Left',  value: 'left' },
    { label: 'Right', value: 'right' },
  ])
})

// ── コマンド / クエリノード ──────────────────────────────────────

test('id から displayName と menuDisplayName を埋める', () => {
  const { defineCommandNode } = require('./_define')
  const n = defineCommandNode({ id: 'DoThing', color: '#8F6D40', run: async () => {} })
  assert.equal(n.displayName, 'DoThing')
  assert.equal(n.menuDisplayName, 'DoThing')
  assert.equal(n.icon, 'play')
  assert.equal(n.defaultStyle.color, '#8F6D40')
  assert.deepEqual(Object.keys(n.inputs), ['trigger'])
  assert.deepEqual(Object.keys(n.outputs), ['done'])
})

test('クエリノードは虫眼鏡アイコンで出力必須', () => {
  const { defineQueryNode } = require('./_define')
  const n = defineQueryNode({ id: 'Q', color: '#000', outputs: { v: {} }, run: async () => {} })
  assert.equal(n.icon, 'magnifying-glass')
  assert.deepEqual(Object.keys(n.outputs), ['v'])
})

test('description が関数ならそのまま保持する', () => {
  const { defineQueryNode } = require('./_define')
  const fn = () => 'resolved'
  const n = defineQueryNode({ id: 'Q2', color: '#000', description: fn, outputs: { v: {} }, run: async () => {} })
  assert.equal(typeof n.description, 'function')
  assert.equal(n.description({}), 'resolved')
})

test('mode や condition や editorType を持つ入力を素通しする', () => {
  const { defineCommandNode } = require('./_define')
  const n = defineCommandNode({
    id: 'C', color: '#000',
    inputs: {
      port: { mode: 'optional' },
      x: { condition: "op === 'a'", editorType: 'select', editorTypeData: { options: [{ value: 'a', label: 'A' }] } },
    },
    run: async () => {},
  })
  assert.equal(n.inputs.port.mode, 'optional')
  assert.equal(n.inputs.x.condition, "op === 'a'")
  assert.equal(n.inputs.x.editorType, 'select')
})

test('icon を明示すれば上書きできる', () => {
  const { defineCommandNode } = require('./_define')
  const n = defineCommandNode({ id: 'C2', color: '#000', icon: 'list-ol', run: async () => {} })
  assert.equal(n.icon, 'list-ol')
})
