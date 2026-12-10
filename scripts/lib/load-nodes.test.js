const { test } = require('node:test')
const assert = require('node:assert/strict')
const { LOCALES, listCoreNodes, loadI18n, buildLocalizedNodes } = require('./load-nodes')

test('29ロケールを検出する', () => {
  assert.equal(LOCALES.length, 29)
  assert.ok(LOCALES.includes('ja_JP'))
  assert.ok(LOCALES.includes('en_US'))
})

test('_coreから78ノードを検出する', () => {
  const nodes = listCoreNodes()
  assert.equal(nodes.length, 78)
  // id と run を持たない export（型・定数・ヘルパー）は拾わない
  assert.ok(nodes.every(n => typeof n.node.id === 'string' && typeof n.node.run === 'function'))
})

test('index.flyde.ts の参照キーと一致する', () => {
  const fs = require('node:fs')
  const path = require('node:path')
  const { REPO_ROOT } = require('./load-nodes')
  const idx = fs.readFileSync(path.join(REPO_ROOT, '_nodes/index.flyde.ts'), 'utf8')
  const referenced = new Set([...idx.matchAll(/\bn\.(\w+)/g)].map(m => m[1]))
  const ja = loadI18n('ja_JP')
  for (const key of referenced) assert.ok(key in ja, `${key} が ja_JP.json に無い`)
})

test('ja_JPでローカライズされたポート名になる', () => {
  const nodes = buildLocalizedNodes('ja_JP')
  const run = nodes.find(n => n.exportName === 'RunCommand')
  assert.equal(run.node.displayName, 'コマンド実行')
  assert.deepEqual(Object.keys(run.node.inputs), ['トリガー', 'コマンド'])
})

test('LocaleName は i18n キー ToJa で解決される', () => {
  const nodes = buildLocalizedNodes('ja_JP')
  const ln = nodes.find(n => n.exportName === 'LocaleName')
  assert.notEqual(ln.node.displayName, 'LocaleName', 'i18nキーの別名解決が効いていない')
})
