const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../../scripts/lib/ts-require')
const cat = require('./_catalog')

test('既知のenumはローカライズされたラベルを返す', () => {
  const opts = cat.enumOpts('TravelMethod')
  assert.ok(opts.length >= 12)
  assert.ok(opts.every(o => typeof o.value === 'string' && typeof o.label === 'string'))
})

test('未知のkindは空配列（例外を投げない）', () => {
  assert.deepEqual(cat.enumOpts('NoSuchKind'), [])
})

test('未知の値は英語キー名にフォールバックする', () => {
  assert.equal(cat.getEnumLabel('TravelMethod', 'NoSuchValue'), 'NoSuchValue')
})

test('ロケールに無いkindは英語キー名にフォールバックする', () => {
  // どの _maps にも存在しない kind。例外を投げず値をそのまま返すこと
  assert.equal(cat.getEnumLabel('NoSuchEnumKind', 'SomeValue'), 'SomeValue')
})

test('ベースにしか無い翻訳はベースから引ける', () => {
  // EntityType は en_US（ベース）にだけラベルがあり ja_JP には無い
  assert.equal(cat.getEnumLabel('EntityType', 'Chicken'), 'Chicken')
})

test('BLOCK_ALLの件数と形は変わらない', () => {
  assert.ok(cat.BLOCK_ALL.length > 600)
  assert.deepEqual(Object.keys(cat.BLOCK_ALL[0]).sort(), ['label', 'value'])
})

// ── ベース継承（マージ関数を直接テストする）─────────────────────────

test('ロケールに無いenum値はベースから引く', () => {
  const merged = cat.mergeEnum(
    { TravelMethod: { Walk: '歩く' } },                        // ロケール
    { TravelMethod: { Walk: 'Walk', Fly: 'Fly' }, DamageCause: { Fall: 'Fall' } }, // ベース
  )
  assert.equal(merged.TravelMethod.Walk, '歩く')
  assert.equal(merged.TravelMethod.Fly, 'Fly')
  assert.equal(merged.DamageCause.Fall, 'Fall')
})

test('ベース継承したkindもenumOptsの選択肢になる', () => {
  const merged = cat.mergeEnum({}, { DamageCause: { Fall: 'Fall', Lava: 'Lava' } })
  assert.deepEqual(Object.keys(merged.DamageCause), ['Fall', 'Lava'])
})
