const { test } = require('node:test')
const assert = require('node:assert/strict')
const { rewriteIndex, rewriteCatalog } = require('./set-lang')

// JSON import には ESM 経路のための属性が必須
const ATTR = " with { type: 'json' }"

const INDEX_EN = [
  `import base from './_i18n/en_US.json'${ATTR}`,
  `import i18n from './_i18n/en_US.json'${ATTR}`,
].join('\n')

const INDEX_JA = [
  `import base from './_i18n/en_US.json'${ATTR}`,
  `import i18n from './_i18n/ja_JP.json'${ATTR}`,
].join('\n')

test('en_USから切り替えてもベース行は守られる', () => {
  const out = rewriteIndex(INDEX_EN, 'ja_JP')
  assert.ok(out.includes("import base from './_i18n/en_US.json'"), 'ベース行が書き換わった')
  assert.ok(out.includes("import i18n from './_i18n/ja_JP.json'"))
})

test('en_USへ切り替えても二重置換しない', () => {
  const out = rewriteIndex(INDEX_JA, 'en_US')
  assert.equal(out.match(/import base from '\.\/_i18n\/en_US\.json'/g).length, 1)
  assert.ok(out.includes("import i18n from './_i18n/en_US.json'"))
})

test('他ロケール間の切り替えも行単位で効く', () => {
  const out = rewriteIndex(INDEX_JA, 'ko_KR')
  assert.ok(out.includes("import base from './_i18n/en_US.json'"))
  assert.ok(out.includes("import i18n from './_i18n/ko_KR.json'"))
})

test('_catalogはベースmaps行を書き換えない', () => {
  const CAT = [
    "import baseMaps from './_maps/en_US.json'",
    "import maps from './_maps/en_US.json'",
    "const locale = 'en_US'",
  ].join('\n')
  const out = rewriteCatalog(CAT, 'ja_JP')
  assert.ok(out.includes("import baseMaps from './_maps/en_US.json'"), 'ベースmaps行が書き換わった')
  assert.ok(out.includes("import maps from './_maps/ja_JP.json'"))
  assert.ok(out.includes("const locale = 'ja_JP'"))
})

test('_catalogのlocale定数も書き換わる', () => {
  const CAT = [
    "import baseMaps from './_maps/en_US.json'",
    "import maps from './_maps/ja_JP.json'",
    "const locale = 'ja_JP'",
  ].join('\n')
  const out = rewriteCatalog(CAT, 'zh_TW')
  assert.ok(out.includes("import maps from './_maps/zh_TW.json'"))
  assert.ok(out.includes("const locale = 'zh_TW'"))
  assert.ok(out.includes("import baseMaps from './_maps/en_US.json'"))
})

test('ベース行が失われたら検出できる', () => {
  const { assertBaseIntact } = require('./set-lang')
  assert.throws(() => assertBaseIntact("import i18n from './_i18n/ja_JP.json'" + ATTR, 'index.flyde.ts'))
  // 属性が落ちた行もベース行として認めない（ESM 経路で壊れるため）
  assert.throws(() => assertBaseIntact("import base from './_i18n/en_US.json'", 'index.flyde.ts'))
  assert.doesNotThrow(() => assertBaseIntact(INDEX_JA, 'index.flyde.ts'))
})
