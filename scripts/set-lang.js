#!/usr/bin/env node
'use strict'

/**
 * 表示言語を切り替える。
 *
 *   node scripts/set-lang.js ja_JP
 *   node scripts/set-lang.js en_US
 *   node scripts/set-lang.js ko_KR
 *
 * 書き換え対象：
 *   _nodes/index.flyde.ts       import i18n from './_i18n/{locale}.json'
 *   _nodes/utils/_catalog.ts    import maps from './_maps/{locale}.json' と locale 定数
 *
 * 置換は必ず「対象の行だけ」に限定する。どちらのファイルも en_US をベース
 * （未翻訳のフォールバック先）として常に import しており、ファイル全体を
 * 文字列置換するとベース行まで書き換わってフォールバックが黙って壊れる。
 */

const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.join(__dirname, '..')
const INDEX_PATH = path.join(ROOT, '_nodes/index.flyde.ts')
const CATALOG_PATH = path.join(ROOT, '_nodes/utils/_catalog.ts')
const BASE_LOCALE = 'en_US'

// JSON の import 属性まで含めて一致を見る（ESM 経路で読むために必須の記述なので、
// これが落ちていたら未翻訳の英語フォールバックごと壊れている）
const BASE_I18N_IMPORT = `import base from './_i18n/${BASE_LOCALE}.json' with { type: 'json' }`
const BASE_MAPS_IMPORT = `import baseMaps from './_maps/${BASE_LOCALE}.json' with { type: 'json' }`

/** 行単位で置換する。pattern に一致した行だけ replacer を適用する */
function replaceLines(content, pattern, replacer) {
  return content
    .split('\n')
    .map(line => (pattern.test(line) ? line.replace(pattern, replacer) : line))
    .join('\n')
}

/** index.flyde.ts の `import i18n from './_i18n/<x>.json'` の行だけを書き換える */
function rewriteIndex(content, to) {
  return replaceLines(
    content,
    /(import i18n from '\.\/_i18n\/)\w+(\.json')/,
    (_m, head, tail) => `${head}${to}${tail}`
  )
}

/**
 * _catalog.ts の `import maps from './_maps/<x>.json'` と
 * `const locale = '<x>'` の行だけを書き換える。
 * baseMaps の import 行には触れない。
 */
function rewriteCatalog(content, to) {
  let out = replaceLines(
    content,
    /(import maps from '\.\/_maps\/)\w+(\.json')/,
    (_m, head, tail) => `${head}${to}${tail}`
  )
  out = replaceLines(
    out,
    /(const locale = ')\w+(')/,
    (_m, head, tail) => `${head}${to}${tail}`
  )
  return out
}

/** 置換後にベースの import 行が残っていることを確認する */
function assertBaseIntact(content, label) {
  const needed = label.includes('_catalog') ? BASE_MAPS_IMPORT : BASE_I18N_IMPORT
  if (!content.includes(needed)) {
    throw new Error(
      `${label}: ベースの import 行が失われました。\n` +
      `  必要な行: ${needed}\n` +
      '  未翻訳のロケールが英語にフォールバックしなくなります。'
    )
  }
}

/** index.flyde.ts から現在のロケールを読む */
function currentLocale() {
  const match = fs.readFileSync(INDEX_PATH, 'utf8').match(/import i18n from '\.\/_i18n\/(\w+)\.json'/)
  return match ? match[1] : null
}

function main() {
  const to = process.argv[2]
  if (!to || !/^\w+_\w+$/.test(to)) {
    console.error('Usage: node set-lang.js <locale>')
    console.error('  e.g. ja_JP, en_US, ko_KR, zh_CN, zh_TW ...')
    return 1
  }

  if (!fs.existsSync(path.join(ROOT, '_nodes/_i18n', `${to}.json`))) {
    console.error(`_nodes/_i18n/${to}.json がありません。`)
    return 1
  }

  const from = currentLocale()
  if (!from) {
    console.error('_nodes/index.flyde.ts から現在のロケールを読めませんでした。')
    return 1
  }
  if (from === to) {
    console.log(`すでに ${to} です。`)
    return 0
  }

  for (const [filePath, rewrite] of [
    [INDEX_PATH, rewriteIndex],
    [CATALOG_PATH, rewriteCatalog],
  ]) {
    const label = path.basename(filePath)
    const before = fs.readFileSync(filePath, 'utf8')
    const after = rewrite(before, to)
    assertBaseIntact(after, label)
    if (after !== before) {
      fs.writeFileSync(filePath, after, 'utf8')
      console.log(`✓ ${label.padEnd(16)} → ${to}`)
    }
  }

  console.log('VSCode のウィンドウをリロードして反映してください（Ctrl+Shift+P → "Reload Window"）。')
  return 0
}

if (require.main === module) process.exit(main())

module.exports = { rewriteIndex, rewriteCatalog, assertBaseIntact, currentLocale }
