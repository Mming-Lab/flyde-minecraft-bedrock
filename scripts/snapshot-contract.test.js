const { test } = require('node:test')
const assert = require('node:assert/strict')
const { buildSurface, buildGolden, DETAIL_LOCALES } = require('./snapshot-contract')
const { listCoreNodes } = require('./lib/load-nodes')

test('29ロケール×全ノードを含む', () => {
  const s = buildSurface()
  assert.equal(Object.keys(s).length, 29)
  const nodeCount = listCoreNodes().length
  for (const locale of Object.keys(s)) {
    assert.equal(Object.keys(s[locale]).length, nodeCount, `${locale} のノード数が合わない`)
  }
})

test('ポート順序を配列で保持する', () => {
  const s = buildSurface()
  assert.deepEqual(s.ja_JP.RunCommand.inputs.map(p => p.name), ['トリガー', 'コマンド'])
})

test('selectの内部値とローカルラベルを記録する', () => {
  const s = buildSurface()
  const op = s.ja_JP.Vector3Op.inputs.find(p => p.name === '演算')
  assert.deepEqual(op.options.map(o => o.value),
    ['assemble', 'add', 'subtract', 'scale', 'floor', 'ceil', 'fill_y'])
  assert.equal(op.options.find(o => o.value === 'floor').label, '⬇️ 切り捨て')
})

test('descriptionテンプレートを既定値で解決する', () => {
  const s = buildSurface()
  // Vector3Op の description は "{{op}} 演算を座標に適用する"
  assert.ok(!s.ja_JP.Vector3Op.description.includes('{{'), 'テンプレートが未解決')
})

test('2回実行しても同一（決定的）', () => {
  assert.deepEqual(buildSurface(), buildSurface())
})

// ── golden の構成（全29ロケールのハッシュ + 参照2ロケールの詳細）──────────

test('goldenは29ロケール全てのハッシュを持つ', () => {
  const g = buildGolden(buildSurface())
  assert.equal(Object.keys(g.localeHashes).length, 29)
  assert.ok(/^[0-9a-f]{40}$/.test(g.localeHashes.ko_KR), 'ハッシュ形式が不正')
})

test('goldenは参照2ロケールの詳細を持つ', () => {
  const g = buildGolden(buildSurface())
  assert.deepEqual(DETAIL_LOCALES, ['en_US', 'ja_JP'])
  assert.deepEqual(Object.keys(g.detail), ['en_US', 'ja_JP'])
  assert.equal(Object.keys(g.detail.ja_JP).length, listCoreNodes().length)
})

test('どのロケールの変更もハッシュで検知できる', () => {
  const base = buildSurface()
  const mutated = JSON.parse(JSON.stringify(base))
  mutated.ko_KR.RunCommand.inputs[0].name = '변경됨'
  const a = buildGolden(base)
  const b = buildGolden(mutated)
  assert.notEqual(a.localeHashes.ko_KR, b.localeHashes.ko_KR, '詳細を持たないロケールの変更が検知できない')
  assert.equal(a.localeHashes.ja_JP, b.localeHashes.ja_JP, '無関係なロケールのハッシュが動いた')
})

test('40件超のselectは件数とハッシュに畳む', () => {
  const g = buildGolden(buildSurface())
  const block = g.detail.ja_JP.Selector.inputs.find(p => p.name === 'ブロック')
  assert.equal(block.options.count, 666)
  assert.ok(/^[0-9a-f]{40}$/.test(block.options.hash))
  // 40件以下のselectは全件そのまま保持する
  const op = g.detail.ja_JP.Vector3Op.inputs.find(p => p.name === '演算')
  assert.equal(op.options.length, 7)
})

test('大きなselectの中身が変わればハッシュが動く', () => {
  const base = buildSurface()
  const mutated = JSON.parse(JSON.stringify(base))
  const target = mutated.ja_JP.Selector.inputs.find(p => p.name === 'ブロック')
  target.options[0].label = '変更後'
  const a = buildGolden(base).detail.ja_JP.Selector.inputs.find(p => p.name === 'ブロック')
  const b = buildGolden(mutated).detail.ja_JP.Selector.inputs.find(p => p.name === 'ブロック')
  assert.notEqual(a.options.hash, b.options.hash)
})

test('goldenは1MB未満に収まる', () => {
  const bytes = JSON.stringify(buildGolden(buildSurface()), null, 2).length
  assert.ok(bytes < 1024 * 1024, `golden が ${(bytes / 1048576).toFixed(2)}MB で大きすぎる`)
})

test('goldenは採取時のアクティブロケールを記録する', () => {
  const { currentLocale } = require('./gen-index')
  const g = buildGolden(buildSurface())
  assert.equal(g.activeLocale, currentLocale())
})

test('アクティブロケール違いは専用メッセージで報告される', () => {
  const { explainMismatch } = require('./snapshot-contract')
  assert.match(explainMismatch('en_US', 'ja_JP'), /npm run lang -- en_US/)
  assert.equal(explainMismatch('ja_JP', 'ja_JP'), null)
})
