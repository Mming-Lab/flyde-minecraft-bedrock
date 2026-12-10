const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../scripts/lib/ts-require')
const { localizeNode } = require('./_factory.ts')

const core = {
  id: 'Demo', displayName: 'Demo', menuDisplayName: 'Demo',
  inputs: { trigger: { description: 'Trigger' }, amount: { description: 'Amount' } },
  outputs: { done: {} },
  run: () => {},
}
// ベースのポート名は _core のキー（trigger/amount/done）と意図的に別名にしている。
// 同名にすると「ベース経由の解決」と「_core 既定へのフォールバック」が区別できず、
// 実装前にテストが通ってしまう。
const base = {
  displayName: 'Demo (base)', menuDisplayName: 'Demo (base)',
  inputs: { trigger: { name: 'Trigger!' }, amount: { name: 'Amount!' } },
  outputs: { done: { name: 'Done!' } },
}
const ja = {
  displayName: 'デモ', menuDisplayName: 'デモ',
  inputs: { trigger: { name: 'トリガー' }, amount: { name: '数' } },
  outputs: { done: { name: '完了' } },
}

test('ロケールのエントリが優先される', () => {
  const n = localizeNode(core, ja, base)
  assert.equal(n.displayName, 'デモ')
  assert.deepEqual(Object.keys(n.inputs), ['トリガー', '数'])
  assert.deepEqual(Object.keys(n.outputs), ['完了'])
})

test('ロケールに無いノードはベース（英語）にフォールバックする', () => {
  const n = localizeNode(core, undefined, base)
  assert.equal(n.displayName, 'Demo (base)')
  assert.deepEqual(Object.keys(n.inputs), ['Trigger!', 'Amount!'])
  assert.deepEqual(Object.keys(n.outputs), ['Done!'])
})

test('ロケールに無いポートだけベースにフォールバックする', () => {
  const partial = {
    displayName: 'デモ', menuDisplayName: 'デモ',
    inputs: { trigger: { name: 'トリガー' } },
    outputs: {},
  }
  const n = localizeNode(core, partial, base)
  assert.deepEqual(Object.keys(n.inputs), ['トリガー', 'Amount!'])
  assert.deepEqual(Object.keys(n.outputs), ['Done!'])
})

test('ベースにも無いノードは_coreの英語定義のまま', () => {
  const n = localizeNode(core, undefined, undefined)
  assert.equal(n.displayName, 'Demo')
  assert.deepEqual(Object.keys(n.inputs), ['trigger', 'amount'])
})

test('ローカライズ後のポート名でrunに渡される値がリマップされる', () => {
  let seenInputs = null
  let seenOutputs = null
  const spy = {
    ...core,
    run: (inputs, outputs) => { seenInputs = Object.keys(inputs); seenOutputs = Object.keys(outputs) },
  }
  localizeNode(spy, ja, base).run({ 'トリガー': 1, '数': 2 }, { '完了': { next() {} } }, {})
  assert.deepEqual(seenInputs.sort(), ['amount', 'trigger'])
  assert.deepEqual(seenOutputs, ['done'])
})

test('descriptionはロケール→ベースの順に解決される', () => {
  const baseDesc = { ...base, description: 'English description' }
  const noDesc = { displayName: 'デモ', menuDisplayName: 'デモ', inputs: {}, outputs: {} }
  assert.equal(localizeNode(core, noDesc, baseDesc).description, 'English description')
  const jaDesc = { ...ja, description: '日本語の説明' }
  assert.equal(localizeNode(core, jaDesc, baseDesc).description, '日本語の説明')
})

test('select optionsのラベルもロケール→ベースの順に解決される', () => {
  const withSelect = {
    ...core,
    inputs: {
      op: {
        description: 'Op',
        defaultValue: 'add',
        editorType: 'select',
        editorTypeData: { options: [{ value: 'add', label: 'Add' }, { value: 'sub', label: 'Sub' }] },
      },
    },
  }
  const baseSel = { displayName: 'Demo (base)', menuDisplayName: 'Demo (base)', inputs: { op: { name: 'Op!', options: { add: 'Add', sub: 'Subtract' } } }, outputs: {} }
  // ロケール側は add だけ翻訳 → sub はベースの 'Subtract' に落ちる
  const jaSel = { displayName: 'デモ', menuDisplayName: 'デモ', inputs: { op: { name: '演算', options: { add: '足す' } } }, outputs: {} }
  const opts = localizeNode(withSelect, jaSel, baseSel).inputs['演算'].editorTypeData.options
  assert.deepEqual(opts, [{ value: 'add', label: '足す' }, { value: 'sub', label: 'Subtract' }])
})

// ── 不完全な i18n エントリへの耐性 ───────────────────────────────
// エントリが壊れていても「そのノードが英語で出る」で済ませる。
// 例外を投げると index.flyde.ts 全体の読み込みが落ち、全ノードが
// Flyde のメニューから消える（教室で最悪の壊れ方）。

test('inputs/outputsキーを持たないエントリでも落ちない', () => {
  const broken = { displayName: 'デモ', menuDisplayName: 'デモ' }
  for (const [label, loc, bse] of [
    ['localeのみ壊れている', broken, base],
    ['baseのみ壊れている', ja, broken],
    ['両方壊れている', broken, broken],
    ['localeが壊れbaseなし', broken, undefined],
    ['baseが壊れlocaleなし', undefined, broken],
  ]) {
    const n = localizeNode(core, loc, bse)
    assert.ok(n.inputs, `${label}: inputs が無い`)
    assert.ok(n.outputs, `${label}: outputs が無い`)
    // _core のポートは必ず残る（名前が英語に落ちることはあっても消えない）
    assert.equal(Object.keys(n.inputs).length, 2, `${label}: 入力ポートが落ちた`)
    assert.equal(Object.keys(n.outputs).length, 1, `${label}: 出力ポートが落ちた`)
  }
})

test('outputsだけ欠けたエントリでも出力ポートは残る', () => {
  const noOutputs = { displayName: 'デモ', menuDisplayName: 'デモ', inputs: { trigger: { name: 'トリガー' } } }
  const n = localizeNode(core, noOutputs, undefined)
  assert.deepEqual(Object.keys(n.inputs), ['トリガー', 'amount'])
  assert.deepEqual(Object.keys(n.outputs), ['done'])
})
