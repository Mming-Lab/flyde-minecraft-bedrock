#!/usr/bin/env node
'use strict'

/**
 * _i18n の健全性を検査する。
 *
 * 1. 未翻訳の一覧（警告）
 *    ノードやポートの翻訳が無いロケールを列挙する。未翻訳は英語へフォールバック
 *    する仕様なので壊れはしない。「どこを翻訳すれば良いか」を知るための一覧。
 *
 * 2. condition 誤置換の検出（エラー）
 *    _factory.ts の rewriteCondition は condition 内の英語ポート名を正規表現で
 *    ローカル名へ「1つずつ順に」置換する。あるポートのローカル名が別のポートの
 *    英語名を独立した語として含んでいると、後続の置換が挿入済みのローカル名を
 *    食ってしまい、condition が壊れて入力ピンが出なくなる。
 *    判定は「逐次置換の結果 ≠ 同時置換の結果」。実際に壊れるので exit 1 にする。
 *
 *   node scripts/lint-i18n.js
 */

const { LOCALES, listCoreNodes, loadI18n } = require('./lib/load-nodes')

// ── 未翻訳の検出 ──────────────────────────────────────────────────

/**
 * 1ノードぶんの未翻訳を返す。
 * @param {{inputs?: object, outputs?: object}} coreNode _core のノード定義
 * @param {object|undefined} entry そのロケールの翻訳エントリ
 */
function detectMissingIn(coreNode, entry) {
  if (!entry) return [{ kind: 'node' }]
  const missing = []
  for (const port of Object.keys(coreNode.inputs ?? {})) {
    if (!entry.inputs?.[port]?.name) missing.push({ kind: 'input', port })
  }
  for (const port of Object.keys(coreNode.outputs ?? {})) {
    if (!entry.outputs?.[port]?.name) missing.push({ kind: 'output', port })
  }
  return missing
}

function findMissing() {
  const nodes = listCoreNodes()
  const result = []
  for (const locale of LOCALES) {
    const i18n = loadI18n(locale)
    for (const entry of nodes) {
      for (const miss of detectMissingIn(entry.node, i18n[entry.i18nKey])) {
        result.push({ locale, exportName: entry.exportName, ...miss })
      }
    }
  }
  return result
}

// ── condition 誤置換の検出 ──────────────────────────────────────────

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** _factory.ts の rewriteCondition と同じ逐次置換（英語名を1つずつ順に置換する） */
function rewriteSequential(cond, enToLocal) {
  let out = cond
  for (const [en, local] of Object.entries(enToLocal)) {
    out = out.replace(new RegExp(`(?<!')\\b${escapeRegex(en)}\\b(?!')`, 'g'), local)
  }
  return out
}

/**
 * 全英語名を1パスで同時に置換する。挿入済みのローカル名を後続の置換が
 * 食うことがないため、これが「意図した結果」になる。
 */
function rewriteSimultaneous(cond, enToLocal) {
  const names = Object.keys(enToLocal)
  if (names.length === 0) return cond
  // 長い名前を先に並べて、部分一致より完全一致を優先させる
  const alt = names.slice().sort((a, b) => b.length - a.length).map(escapeRegex).join('|')
  return cond.replace(new RegExp(`(?<!')\\b(?:${alt})\\b(?!')`, 'g'), m => enToLocal[m] ?? m)
}

/**
 * 1ノードぶんの condition 誤置換を返す。
 *
 * 判定は「逐次置換（現在の実装）の結果 ≠ 同時置換の結果」。
 * 単なる部分文字列の包含では誤検知になる（rewriteCondition は \b 付きで置換するため、
 * 例えば `poz_xz` の中の `z` は単語境界が立たず置換されない）。
 * 実際に壊れるのは、あるポートのローカル名が別のポートの英語名を独立した語として
 * 含んでいて、後続の置換が挿入済みテキストを食ってしまう場合。
 *
 * @param {{inputs?: Record<string, {name?: string, condition?: string}>}} nodeLike
 */
function detectCollisionsIn(nodeLike) {
  const entries = Object.entries(nodeLike.inputs ?? {})
  if (!entries.some(([, pin]) => pin.condition)) return []

  const enToLocal = {}
  for (const [port, pin] of entries) enToLocal[port] = pin.name ?? port

  const hits = []
  for (const [port, pin] of entries) {
    if (!pin.condition) continue
    const sequential = rewriteSequential(pin.condition, enToLocal)
    const simultaneous = rewriteSimultaneous(pin.condition, enToLocal)
    if (sequential !== simultaneous) {
      hits.push({ port, condition: pin.condition, sequential, simultaneous })
    }
  }
  return hits
}

function findConditionCollisions() {
  const result = []
  for (const locale of LOCALES) {
    const i18n = loadI18n(locale)
    for (const entry of listCoreNodes()) {
      const translated = i18n[entry.i18nKey]
      if (!translated) continue
      // _core の condition を、翻訳後のポート名に差し替えた形で判定する
      const inputs = {}
      for (const [port, pin] of Object.entries(entry.node.inputs ?? {})) {
        inputs[port] = {
          name: translated.inputs?.[port]?.name ?? port,
          condition: pin.condition,
        }
      }
      for (const hit of detectCollisionsIn({ inputs })) {
        result.push({ locale, exportName: entry.exportName, ...hit })
      }
    }
  }
  return result
}

// ── CLI ──────────────────────────────────────────────────────────

function main() {
  const collisions = findConditionCollisions()
  const missing = findMissing()

  if (missing.length === 0) {
    console.log('✓ 未翻訳 0 件')
  } else {
    // ロケールごとにまとめて表示する（1ノード未翻訳で29行出ると読めない）
    const byLocale = new Map()
    for (const m of missing) {
      if (!byLocale.has(m.locale)) byLocale.set(m.locale, [])
      byLocale.get(m.locale).push(m)
    }
    const nodeLevel = missing.filter(m => m.kind === 'node')
    console.log(`⚠ 未翻訳 ${missing.length} 件（${byLocale.size} ロケール）`)
    console.log('  未翻訳の項目は英語表記にフォールバックします（動作はします）。')
    const names = [...new Set(nodeLevel.map(m => m.exportName))]
    if (names.length > 0) {
      console.log(`\n  エントリ自体が無いノード: ${names.join(', ')}`)
      for (const name of names) {
        const locales = nodeLevel.filter(m => m.exportName === name).map(m => m.locale)
        console.log(`    ${name}: ${locales.length} ロケール（${locales.join(' ')}）`)
      }
    }
    const portLevel = missing.filter(m => m.kind !== 'node')
    if (portLevel.length > 0) {
      console.log(`\n  ポート単位の未翻訳: ${portLevel.length} 件`)
      for (const m of portLevel.slice(0, 30)) {
        console.log(`    ${m.locale} ${m.exportName}.${m.port} (${m.kind})`)
      }
      if (portLevel.length > 30) console.log(`    ... 他 ${portLevel.length - 30} 件`)
    }
  }

  if (collisions.length === 0) {
    console.log('✓ condition 誤置換 0 件')
    return 0
  }

  console.error(`\n✗ condition 誤置換 ${collisions.length} 件`)
  console.error('  _factory.ts の rewriteCondition の逐次置換が、挿入済みのローカル名を')
  console.error('  後続の置換が食っています。condition が壊れて入力ピンが出なくなります。')
  for (const c of collisions.slice(0, 30)) {
    console.error(`    ${c.locale} ${c.exportName}.${c.port}`)
    console.error(`      元:   ${c.condition}`)
    console.error(`      実際: ${c.sequential}`)
    console.error(`      期待: ${c.simultaneous}`)
  }
  if (collisions.length > 30) console.error(`    ... 他 ${collisions.length - 30} 件`)
  return 1
}

if (require.main === module) process.exit(main())

module.exports = { findMissing, findConditionCollisions, detectMissingIn, detectCollisionsIn }
