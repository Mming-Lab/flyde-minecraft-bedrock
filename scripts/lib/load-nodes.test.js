const { test } = require('node:test')
const assert = require('node:assert/strict')
const { LOCALES, listCoreNodes, loadI18n, buildLocalizedNodes } = require('./load-nodes')

test('29ロケールを検出する', () => {
  assert.equal(LOCALES.length, 29)
  assert.ok(LOCALES.includes('ja_JP'))
  assert.ok(LOCALES.includes('en_US'))
})

test('_coreのCodeNodeだけを検出する', () => {
  const nodes = listCoreNodes()
  assert.ok(nodes.length >= 78, `ノードが ${nodes.length} 件しか見つからない`)
  // id と run を持たない export（型・定数・ヘルパー）は拾わない
  assert.ok(nodes.every(n => typeof n.node.id === 'string' && typeof n.node.run === 'function'))
  // export 名の重複が無い（重複すると index 生成で同名 export になる）
  assert.equal(new Set(nodes.map(n => n.exportName)).size, nodes.length)
})

test('ベース（en_US）は全ノードのエントリを持つ', () => {
  // ロケールは未翻訳でもベースへフォールバックできるが、ベースが欠けると
  // _core の英語定義まで落ちて説明文が失われる。ベースだけは常に完全であること。
  const base = loadI18n('en_US')
  for (const entry of listCoreNodes()) {
    assert.ok(entry.i18nKey in base, `${entry.exportName} が en_US.json に無い`)
  }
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
