'use strict'

/**
 * _core のノード定義と _i18n の翻訳を Node から読み込むライブラリ。
 * snapshot-contract / lint-i18n / gen-index が共有する土台。
 */

require('./ts-require')

const fs = require('node:fs')
const path = require('node:path')

const REPO_ROOT = path.resolve(__dirname, '..', '..')
const NODES_DIR = path.join(REPO_ROOT, '_nodes')
const I18N_DIR = path.join(NODES_DIR, '_i18n')

/** ベースロケール。未翻訳の項目はここへフォールバックする */
const BASE_LOCALE = 'en_US'

/**
 * _core のモジュール一覧。順序・別名は index.flyde.ts の import 順と同じ。
 * category は gen-index のコメント区切りに使う。
 */
const CORE_MODULES = [
  { category: 'Connection',           path: '_core/connection',       ns: 'conn' },
  { category: 'Player events',        path: '_core/events/player',    ns: 'evPlayer' },
  { category: 'Block events',         path: '_core/events/block',     ns: 'evBlock' },
  { category: 'Item events',          path: '_core/events/item',      ns: 'evItem' },
  { category: 'Mob events',           path: '_core/events/mob',       ns: 'evMob' },
  { category: 'Gameplay commands',    path: '_core/commands/gameplay', ns: 'cmdGameplay' },
  { category: 'Player commands',      path: '_core/commands/player',  ns: 'cmdPlayer' },
  { category: 'Info',                 path: '_core/utils/info',       ns: 'info' },
  { category: 'Selectors',            path: '_core/utils/selectors',  ns: 'selectors' },
  { category: 'Converters',           path: '_core/utils/converters', ns: 'converters' },
  { category: 'Math',                 path: '_core/utils/math',       ns: 'math' },
  { category: 'Test utilities',       path: '_core/utils/assert',     ns: 'assertUtil' },
  { category: 'Agents',               path: '_core/agents',           ns: 'agents' },
  { category: 'Scoreboard',           path: '_core/scoreboard',       ns: 'scoreboard' },
]

/**
 * export 名と i18n キーが一致しないノードの明示テーブル。
 * 暗黙の規約にせず、ここに書かれたものだけを例外として扱う。
 */
const I18N_KEY_OVERRIDES = {
  LocaleName: 'ToJa',
}

/** _i18n/*.json のベース名（ソート済み） */
const LOCALES = fs
  .readdirSync(I18N_DIR)
  .filter(f => f.endsWith('.json'))
  .map(f => path.basename(f, '.json'))
  .sort()

function isCodeNode(value) {
  return (
    value != null &&
    typeof value === 'object' &&
    typeof value.id === 'string' &&
    typeof value.run === 'function'
  )
}

/** 全 _core モジュールの CodeNode を、CORE_MODULES 順・モジュール内 export 順で返す */
function listCoreNodes() {
  const result = []
  for (const mod of CORE_MODULES) {
    const ns = require(path.join(NODES_DIR, `${mod.path}.ts`))
    for (const [exportName, value] of Object.entries(ns)) {
      if (!isCodeNode(value)) continue
      result.push({
        exportName,
        nodeId: value.id,
        i18nKey: I18N_KEY_OVERRIDES[exportName] ?? exportName,
        category: mod.category,
        modulePath: mod.path,
        ns: mod.ns,
        node: value,
      })
    }
  }
  return result
}

/** ロケールの翻訳オブジェクトを読む */
function loadI18n(locale) {
  return JSON.parse(fs.readFileSync(path.join(I18N_DIR, `${locale}.json`), 'utf8'))
}

/** 指定ロケールでローカライズ済みの CodeNode 一覧を組み立てる */
function buildLocalizedNodes(locale) {
  const { localizeNode } = require(path.join(NODES_DIR, '_factory.ts'))
  const i18n = loadI18n(locale)
  const base = loadI18n(BASE_LOCALE)
  return listCoreNodes().map(entry => ({
    exportName: entry.exportName,
    nodeId: entry.nodeId,
    category: entry.category,
    node: localizeNode(entry.node, i18n[entry.i18nKey], base[entry.i18nKey]),
  }))
}

module.exports = {
  REPO_ROOT,
  LOCALES,
  BASE_LOCALE,
  CORE_MODULES,
  I18N_KEY_OVERRIDES,
  listCoreNodes,
  loadI18n,
  buildLocalizedNodes,
}
