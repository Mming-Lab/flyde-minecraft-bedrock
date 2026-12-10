const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { renderIndex } = require('./gen-index')
const { REPO_ROOT, listCoreNodes } = require('./lib/load-nodes')

const INDEX = path.join(REPO_ROOT, '_nodes/index.flyde.ts')

test('全ノードぶんのexport行を生成する', () => {
  const out = renderIndex()
  assert.equal([...out.matchAll(/^export const /gm)].length, listCoreNodes().length)
})

test('現在のロケール指定を保持する', () => {
  const current = fs.readFileSync(INDEX, 'utf8').match(/_i18n\/(\w+)\.json/)[1]
  assert.ok(renderIndex().includes(`_i18n/${current}.json`))
})

test('生成物は手編集禁止の注記を持つ', () => {
  assert.ok(renderIndex().startsWith('//'))
})

test('既存のexport集合と完全に一致する', () => {
  const namesOf = src => new Set([...src.matchAll(/^export const (\w+)/gm)].map(m => m[1]))
  assert.deepEqual([...namesOf(renderIndex())].sort(), [...namesOf(fs.readFileSync(INDEX, 'utf8'))].sort())
})

test('i18nキーの例外（LocaleName→ToJa）を保持する', () => {
  assert.ok(/export const LocaleName\s*=.*n\.ToJa/.test(renderIndex()))
})

test('全_coreモジュールをimportする', () => {
  const out = renderIndex()
  for (const mod of require('./lib/load-nodes').CORE_MODULES) {
    assert.ok(out.includes(`'./${mod.path}'`), `${mod.path} のimportが無い`)
  }
})

test('生成は決定的', () => {
  assert.equal(renderIndex(), renderIndex())
})

test('全ノードがちょうど1回exportされる', () => {
  const out = renderIndex()
  for (const entry of listCoreNodes()) {
    const hits = [...out.matchAll(new RegExp(`^export const ${entry.exportName}\\b`, 'gm'))]
    assert.equal(hits.length, 1, `${entry.exportName} のexportが ${hits.length} 回`)
  }
})

test('ディスク上のindex.flyde.tsが生成結果と完全に一致する', () => {
  // 生成物なので手編集は無効。_core を触ったら npm run gen:index が必要。
  assert.equal(
    fs.readFileSync(INDEX, 'utf8'),
    renderIndex(),
    'index.flyde.ts が生成結果と違います。`npm run gen:index` を実行してください。'
  )
})
