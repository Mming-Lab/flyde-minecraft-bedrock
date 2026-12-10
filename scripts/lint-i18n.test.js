const { test } = require('node:test')
const assert = require('node:assert/strict')
const { findMissing, findConditionCollisions, detectCollisionsIn } = require('./lint-i18n')

test('ベース（en_US）には未翻訳が無い', () => {
  // 他のロケールは未翻訳でもベースへフォールバックするので許容する。
  // ベースが欠けるとフォールバック先が無くなるのでこれは許さない。
  assert.deepEqual(findMissing().filter(m => m.locale === 'en_US'), [])
})

test('未翻訳はベースに存在するノードに限られる', () => {
  const { loadI18n } = require('./lib/load-nodes')
  const base = loadI18n('en_US')
  for (const m of findMissing()) {
    assert.ok(m.exportName in base || base[m.exportName] === undefined,
      `${m.exportName} の扱いが不明`)
  }
})

test('現状はcondition衝突ゼロ', () => {
  assert.deepEqual(findConditionCollisions(), [])
})

test('逐次置換が挿入済みテキストを食う組み合わせを検出する', () => {
  // position のローカル名が scale（別ポートの英語名）を独立した語として含むため、
  // 逐次置換では position→"scale 位置" の後に scale→"倍率" が走って壊れる
  const hits = detectCollisionsIn({
    inputs: {
      op:       { name: '演算' },
      position: { name: 'scale 位置', condition: "op === 'scale'" },
      scale:    { name: '倍率', condition: "position !== null" },
    },
  })
  assert.equal(hits.length, 1)
  assert.equal(hits[0].port, 'scale')
  assert.equal(hits[0].simultaneous, 'scale 位置 !== null')
  assert.equal(hits[0].sequential, '倍率 位置 !== null')
})

test('単語境界が立たない部分一致は衝突扱いしない', () => {
  // 「座標」は「座標A」の部分文字列だが、英語名 pos は pos_a の中で単語境界が立たないので安全
  assert.deepEqual(detectCollisionsIn({
    inputs: {
      op:    { name: '演算' },
      pos:   { name: '座標' },
      pos_a: { name: '座標A', condition: "op === 'add'" },
    },
  }), [])
})

test('conditionが無いノードは衝突扱いしない', () => {
  assert.deepEqual(detectCollisionsIn({
    inputs: { position: { name: 'scale 位置' }, scale: { name: '倍率' } },
  }), [])
})

test('未翻訳検出がノード単位の欠落を見つける', () => {
  const { detectMissingIn } = require('./lint-i18n')
  const core = { inputs: { trigger: {}, command: {} }, outputs: { done: {} } }
  assert.deepEqual(detectMissingIn(core, undefined), [{ kind: 'node' }])
})

test('未翻訳検出がポート単位の欠落を見つける', () => {
  const { detectMissingIn } = require('./lint-i18n')
  const core = { inputs: { trigger: {}, command: {} }, outputs: { done: {} } }
  const entry = { inputs: { trigger: { name: 'トリガー' } }, outputs: {} }
  assert.deepEqual(detectMissingIn(core, entry), [
    { kind: 'input', port: 'command' },
    { kind: 'output', port: 'done' },
  ])
})
