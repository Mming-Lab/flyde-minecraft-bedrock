#!/usr/bin/env node
'use strict'

/**
 * _nodes/index.flyde.ts を _core の export から生成する。
 *
 * ノードを足すたびに index.flyde.ts へ1行足す作業と、
 * 足し忘れ（_core にあるのにメニューに出ない）を無くすため。
 *
 * Flyde エディタはモジュールの export を見てノードメニューを作る。
 * 動的 export（exports[name] = ...）を拾うかは未検証なので、
 * 静的 export の形は保ったまま、その行のテキストだけを生成する。
 *
 *   node scripts/gen-index.js
 */

const fs = require('node:fs')
const path = require('node:path')
const { REPO_ROOT, CORE_MODULES, listCoreNodes } = require('./lib/load-nodes')

const INDEX_PATH = path.join(REPO_ROOT, '_nodes/index.flyde.ts')
const DEFAULT_LOCALE = 'en_US'
const BASE_LOCALE = 'en_US'

const HEADER = [
  '// このファイルは scripts/gen-index.js の生成物です。手で編集しないでください。',
  '// ノードを追加したら `npm run gen:index` を実行してください。',
  '//',
  '// ロケールの切り替えは `npm run lang -- <locale>` で行います',
  '// （scripts/set-lang.js が下の i18n の import 行を書き換えます）。',
]

/** 既存ファイルから現在のロケールを読む。生成でロケールを巻き戻さないため。 */
function currentLocale() {
  if (!fs.existsSync(INDEX_PATH)) return DEFAULT_LOCALE
  const match = fs.readFileSync(INDEX_PATH, 'utf8').match(/import i18n from '\.\/_i18n\/(\w+)\.json'/)
  return match ? match[1] : DEFAULT_LOCALE
}

/** export 行を揃えて読みやすくする（カテゴリ内で桁を合わせる） */
function renderCategory(category, entries) {
  const nameWidth = Math.max(...entries.map(e => e.exportName.length))
  const refWidth = Math.max(...entries.map(e => `${e.ns}.${e.exportName},`.length))
  const keyWidth = Math.max(...entries.map(e => `n.${e.i18nKey},`.length))
  const lines = [`// ${category}`]
  for (const e of entries) {
    const name = e.exportName.padEnd(nameWidth)
    const ref = `${e.ns}.${e.exportName},`.padEnd(refWidth)
    const key = `n.${e.i18nKey},`.padEnd(keyWidth)
    lines.push(`export const ${name} = ln(${ref} ${key} b.${e.i18nKey})`)
  }
  return lines
}

function renderIndex() {
  const locale = currentLocale()
  const nodes = listCoreNodes()

  const out = [...HEADER, '']

  // import は拡張子を明示し、JSON には import 属性を付ける。
  // Flyde は .ts を ts-node 経由で読むが、環境によっては ts-node の登録に失敗して
  // Node のネイティブ型ストリップ（= ESM）にフォールバックする。ESM は拡張子なしの
  // 相対 import を解決できず、JSON には属性を要求するため、両方の経路で読める形にする。
  out.push("import { localizeNode } from './_factory.ts'")
  out.push("import { withDiagLog } from './diag.ts'")
  // ベース（en_US）は常に読む。未翻訳のロケールは英語表記にフォールバックする。
  out.push(`import base from './_i18n/${BASE_LOCALE}.json' with { type: 'json' }`)
  out.push(`import i18n from './_i18n/${locale}.json' with { type: 'json' }`)
  for (const mod of CORE_MODULES) {
    out.push(`import * as ${mod.ns} from './${mod.path}.ts'`)
  }
  out.push('')
  out.push('const n = i18n as Record<string, any>')
  out.push('const b = base as Record<string, any>')
  out.push('const ln = (node: any, t: any, bt: any) => withDiagLog(localizeNode(node, t, bt))')

  for (const mod of CORE_MODULES) {
    const entries = nodes.filter(e => e.modulePath === mod.path)
    if (entries.length === 0) continue
    out.push('')
    out.push(...renderCategory(mod.category, entries))
  }

  return `${out.join('\n')}\n`
}

function main() {
  const content = renderIndex()
  const before = fs.existsSync(INDEX_PATH) ? fs.readFileSync(INDEX_PATH, 'utf8') : null
  fs.writeFileSync(INDEX_PATH, content, 'utf8')
  const count = [...content.matchAll(/^export const /gm)].length
  const verb = before === content ? '変更なし' : '更新'
  console.log(`✓ index.flyde.ts を${verb}: ${count} ノード（ロケール ${currentLocale()}）`)
  return 0
}

if (require.main === module) process.exit(main())

module.exports = { renderIndex, currentLocale, INDEX_PATH }
