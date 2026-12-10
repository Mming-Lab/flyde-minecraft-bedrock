#!/usr/bin/env node
'use strict'

/**
 * 全ノード × 全ロケールの「公開面」を JSON にダンプして golden と比較する。
 *
 * 公開面 = .flyde の YAML から直接参照されるもの：
 *   node id / ローカライズ済みポート名とその順序 / select の内部値 /
 *   デフォルト値 / condition / 表示名・説明。
 * ここが1文字でも変わると生徒の既存フローが黙って壊れるため、
 * リファクタリングの各段階でこのスナップショットの差分ゼロを確認する。
 *
 *   node scripts/snapshot-contract.js            golden と比較（差分ありなら exit 1）
 *   node scripts/snapshot-contract.js --update   golden を更新
 *   node scripts/snapshot-contract.js --detail ko_KR   指定ロケールの詳細を表示
 */

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const { REPO_ROOT, LOCALES, buildLocalizedNodes } = require('./lib/load-nodes')
const { currentLocale } = require('./gen-index')

const GOLDEN_PATH = path.join(REPO_ROOT, 'contracts', 'public-surface.json')

/**
 * description が {{port}} テンプレートで関数になっている場合に渡す config。
 * 各 select 入力へ自身の defaultValue を入れることで、
 * 「select ラベルの翻訳が変わった」ことも差分として検知できる。
 */
function sampleConfig(inputs) {
  const config = {}
  for (const [name, pin] of Object.entries(inputs)) {
    if (pin.editorType === 'select') {
      config[name] = { type: 'select', value: pin.defaultValue }
    } else if (pin.defaultValue !== undefined) {
      config[name] = { type: 'string', value: pin.defaultValue }
    }
  }
  return config
}

function resolveDescription(node) {
  const { description } = node
  if (typeof description !== 'function') return description ?? null
  try {
    return description(sampleConfig(node.inputs ?? {}))
  } catch (err) {
    return `<description threw: ${err.message}>`
  }
}

function portSurface(name, pin) {
  const options = pin.editorTypeData?.options
  return {
    name,
    description: pin.description ?? null,
    defaultValue: pin.defaultValue ?? null,
    mode: pin.mode ?? null,
    editorType: pin.editorType ?? null,
    condition: pin.condition ?? null,
    options: Array.isArray(options)
      ? options.map(o => ({ value: o.value, label: o.label }))
      : null,
  }
}

function nodeSurface(node) {
  return {
    nodeId: node.id,
    displayName: node.displayName ?? null,
    menuDisplayName: node.menuDisplayName ?? null,
    description: resolveDescription(node),
    icon: node.icon ?? null,
    color: node.defaultStyle?.color ?? null,
    inputs: Object.entries(node.inputs ?? {}).map(([n, p]) => portSurface(n, p)),
    outputs: Object.entries(node.outputs ?? {}).map(([n, p]) => ({
      name: n,
      description: p?.description ?? null,
    })),
  }
}

/** { [locale]: { [exportName]: NodeSurface } } */
function buildSurface() {
  const surface = {}
  for (const locale of LOCALES) {
    const perNode = {}
    for (const entry of buildLocalizedNodes(locale)) {
      perNode[entry.exportName] = nodeSurface(entry.node)
    }
    surface[locale] = perNode
  }
  return surface
}

// ── golden への縮約 ──────────────────────────────────────────────
//
// 全29ロケールの詳細をそのまま保存すると golden が 6.5MB になり、
// ノードを足すたびに数MBのblobがリポジトリに積まれる（git clone で配布しているので致命的）。
// 検知力を落とさずに縮約する：
//   ・全29ロケールぶんのハッシュ → どのロケールの変更も必ず検知できる
//   ・参照2ロケール（en_US = ベース、ja_JP = 主要言語）の詳細 → 何が変わったかがすぐ読める
//   ・ハッシュだけが動いたロケールは `--detail <locale>` で中身を確認する
// 巨大な select（ブロック666件など）も件数+ハッシュに畳む。

const DETAIL_LOCALES = ['en_US', 'ja_JP']
const MAX_INLINE_OPTIONS = 40

function sha1(value) {
  return crypto.createHash('sha1').update(JSON.stringify(value)).digest('hex')
}

/** 巨大な options を { count, hash } に畳んだノード詳細を返す */
function foldLargeOptions(node) {
  return {
    ...node,
    inputs: node.inputs.map(pin =>
      Array.isArray(pin.options) && pin.options.length > MAX_INLINE_OPTIONS
        ? { ...pin, options: { count: pin.options.length, hash: sha1(pin.options) } }
        : pin
    ),
  }
}

/**
 * buildSurface() の結果を golden の形に縮約する。
 *
 * activeLocale も記録する。_catalog.ts はアクティブなロケールの _maps を静的 import
 * しているため、Selector / LocaleName の選択肢は「どの言語に切り替えているか」で
 * 全ロケールぶん変わる。golden はアクティブロケールごとの採取物であり、
 * 別の言語に切り替えた状態で比較すると全ロケールのハッシュが動く。
 */
function buildGolden(surface) {
  const localeHashes = {}
  for (const locale of LOCALES) localeHashes[locale] = sha1(surface[locale])

  const detail = {}
  for (const locale of DETAIL_LOCALES) {
    if (!surface[locale]) continue
    detail[locale] = Object.fromEntries(
      Object.entries(surface[locale]).map(([name, node]) => [name, foldLargeOptions(node)])
    )
  }
  return { activeLocale: currentLocale(), localeHashes, detail }
}

/** アクティブロケールが golden 採取時と違う場合の説明文。一致していれば null */
function explainMismatch(goldenLocale, actualLocale) {
  if (goldenLocale === actualLocale) return null
  return [
    `アクティブロケールが golden 採取時と違います（golden: ${goldenLocale} / 現在: ${actualLocale}）。`,
    '_catalog.ts はアクティブなロケールの _maps を読むため、Selector などの選択肢が',
    '全ロケールぶん変わります。これは回帰ではありません。',
    `比較するには \`npm run lang -- ${goldenLocale}\` で戻してください。`,
  ].join('\n  ')
}

// ── 差分検出 ────────────────────────────────────────────────────

/** 2つの値を再帰的に比較し、不一致箇所のパスを列挙する */
function collectDiffs(expected, actual, trail = [], out = []) {
  const here = trail.join(' → ') || '(root)'
  if (Array.isArray(expected) && Array.isArray(actual)) {
    if (expected.length !== actual.length) {
      out.push(`${here}: 要素数 ${expected.length} → ${actual.length}`)
    }
    for (let i = 0; i < Math.max(expected.length, actual.length); i++) {
      collectDiffs(expected[i], actual[i], [...trail, `[${i}]`], out)
    }
    return out
  }
  const bothObjects =
    expected && actual && typeof expected === 'object' && typeof actual === 'object'
  if (bothObjects) {
    for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
      collectDiffs(expected[key], actual[key], [...trail, key], out)
    }
    return out
  }
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    out.push(`${here}: ${JSON.stringify(expected)} → ${JSON.stringify(actual)}`)
  }
  return out
}

function serialize(surface) {
  return `${JSON.stringify(surface, null, 2)}\n`
}

function main() {
  const args = process.argv.slice(2)
  const update = args.includes('--update')
  const detailIdx = args.indexOf('--detail')

  // --detail <locale>: ハッシュだけが動いたロケールの中身を確認する
  if (detailIdx !== -1) {
    const locale = args[detailIdx + 1]
    if (!locale || !LOCALES.includes(locale)) {
      console.error(`--detail にはロケール名が必要です（${LOCALES.join(', ')}）`)
      return 1
    }
    console.log(serialize(buildSurface()[locale]))
    return 0
  }

  const surface = buildSurface()
  const golden = buildGolden(surface)

  if (update) {
    fs.mkdirSync(path.dirname(GOLDEN_PATH), { recursive: true })
    fs.writeFileSync(GOLDEN_PATH, serialize(golden), 'utf8')
    const nodeCount = Object.keys(surface[LOCALES[0]] ?? {}).length
    const kb = (fs.statSync(GOLDEN_PATH).size / 1024).toFixed(0)
    console.log(`✓ golden を更新: ${LOCALES.length} ロケール × ${nodeCount} ノード (${kb}KB)`)
    console.log(`  ${path.relative(REPO_ROOT, GOLDEN_PATH)}`)
    return 0
  }

  if (!fs.existsSync(GOLDEN_PATH)) {
    console.error(`golden がありません: ${path.relative(REPO_ROOT, GOLDEN_PATH)}`)
    console.error('初回は `npm run contract:update` で作成してください。')
    return 1
  }

  const expected = JSON.parse(fs.readFileSync(GOLDEN_PATH, 'utf8'))

  // ロケールを切り替えた状態での比較は、回帰ではなく採取条件の違いなので先に伝える
  const mismatch = explainMismatch(expected.activeLocale, golden.activeLocale)
  if (mismatch) {
    console.error(`✗ ${mismatch}`)
    return 1
  }

  const diffs = collectDiffs(expected, golden)

  if (diffs.length === 0) {
    const nodeCount = Object.keys(surface[LOCALES[0]] ?? {}).length
    console.log(`✓ 公開面に差分なし（${LOCALES.length} ロケール × ${nodeCount} ノード）`)
    return 0
  }

  console.error(`✗ 公開面に ${diffs.length} 件の差分があります（golden → 現在）:\n`)
  const SHOWN = 50
  for (const line of diffs.slice(0, SHOWN)) console.error(`  ${line}`)
  if (diffs.length > SHOWN) console.error(`  ... 他 ${diffs.length - SHOWN} 件`)
  if (diffs.some(d => d.startsWith('localeHashes'))) {
    console.error(
      '\n詳細を持たないロケールの変更は ' +
      '`node scripts/snapshot-contract.js --detail <locale>` で中身を確認できます。'
    )
  }
  console.error('\n意図した変更なら `npm run contract:update` で golden を更新してください。')
  return 1
}

if (require.main === module) process.exit(main())

module.exports = {
  buildSurface,
  buildGolden,
  collectDiffs,
  explainMismatch,
  DETAIL_LOCALES,
  MAX_INLINE_OPTIONS,
}
