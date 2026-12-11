const { test } = require('node:test')
const assert = require('node:assert/strict')
const { renderNode, renderI18n, parseArgs } = require('./new-node')

test('引数を解析する', () => {
  assert.deepEqual(parseArgs(['--kind', 'event', '--id', 'OnFoo']), { kind: 'event', id: 'OnFoo' })
  assert.deepEqual(parseArgs(['--kind=command', '--id=DoFoo']), { kind: 'command', id: 'DoFoo' })
})

test('未知の kind は弾く', () => {
  assert.throws(() => parseArgs(['--kind', 'bogus', '--id', 'X']), /kind/)
})

test('id が無ければ弾く', () => {
  assert.throws(() => parseArgs(['--kind', 'event']), /id/)
})

test('イベントノードの雛形を生成する', () => {
  const code = renderNode({ kind: 'event', id: 'OnFoo' })
  assert.match(code, /export const OnFoo = defineEventNode/)
  assert.match(code, /id: 'OnFoo'/)
  // ノードIDは OnPlayerChat、socket-be のイベント名は PlayerChat なので On を落とす
  assert.match(code, /ServerEvent\.Foo/)
  assert.match(code, /outputs:/)
  assert.match(code, /emit:/)
})

test('コマンドノードの雛形を生成する', () => {
  const code = renderNode({ kind: 'command', id: 'DoFoo' })
  assert.match(code, /export const DoFoo = defineCommandNode/)
  assert.match(code, /run: async \(\{ world \}/)
})

test('クエリノードの雛形を生成する', () => {
  const code = renderNode({ kind: 'query', id: 'GetFoo' })
  assert.match(code, /export const GetFoo = defineQueryNode/)
  assert.match(code, /outputs:/)
})

test('エージェントノードの雛形を生成する', () => {
  const code = renderNode({ kind: 'agent', id: 'AgentFoo' })
  assert.match(code, /export const AgentFoo = defineAgentNode/)
  assert.match(code, /run: async \(agent/)
})

test('i18n 雛形は en_US のエントリ形を満たす', () => {
  const entry = renderI18n({ kind: 'event', id: 'OnFoo' })
  assert.equal(entry.displayName, 'OnFoo')
  assert.equal(entry.menuDisplayName, 'OnFoo')
  assert.ok('description' in entry)
  assert.deepEqual(Object.keys(entry.inputs), ['world'])
  assert.ok(entry.outputs && typeof entry.outputs === 'object')
})

test('コマンド系の i18n 雛形は trigger と done を持つ', () => {
  const entry = renderI18n({ kind: 'command', id: 'DoFoo' })
  assert.deepEqual(Object.keys(entry.inputs), ['trigger'])
  assert.deepEqual(Object.keys(entry.outputs), ['done'])
})
