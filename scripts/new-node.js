#!/usr/bin/env node
'use strict'

/**
 * 新しいノードの雛形を生成する。
 *
 *   npm run new-node -- --kind event   --id OnPlayerSneak
 *   npm run new-node -- --kind command --id SetTime
 *   npm run new-node -- --kind query   --id GetDifficulty
 *   npm run new-node -- --kind agent   --id AgentInspect
 *
 * やること:
 *   1. 指定した _core ファイルの末尾にノード定義を追記（--file で指定、省略時は kind ごとの既定）
 *   2. _i18n/en_US.json にエントリ雛形を追記（他ロケールは英語フォールバックするので不要）
 *   3. npm run gen:index を促す
 *
 * 中身（出力ポートと emit / run）は埋めてもらう前提の雛形。
 */

const fs = require('node:fs')
const path = require('node:path')
const { REPO_ROOT } = require('./lib/load-nodes')

const KINDS = ['event', 'command', 'query', 'agent']

/** kind ごとの既定の追記先（_nodes/ からの相対パス）*/
const DEFAULT_FILES = {
  event:   '_core/events/player.ts',
  command: '_core/commands/gameplay.ts',
  query:   '_core/commands/gameplay.ts',
  agent:   '_core/agents.ts',
}

function parseArgs(argv) {
  const opts = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    const eq = arg.indexOf('=')
    if (arg.startsWith('--') && eq !== -1) {
      opts[arg.slice(2, eq)] = arg.slice(eq + 1)
    } else if (arg.startsWith('--')) {
      opts[arg.slice(2)] = argv[++i]
    }
  }
  if (!opts.kind || !KINDS.includes(opts.kind)) {
    throw new Error(`--kind は ${KINDS.join(' / ')} のいずれかを指定してください`)
  }
  if (!opts.id || !/^[A-Za-z][A-Za-z0-9]*$/.test(opts.id)) {
    throw new Error('--id にノードID（英数字、先頭は英字）を指定してください')
  }
  return opts
}

// ── 雛形 ──────────────────────────────────────────────────────────

const TEMPLATES = {
  event: ({ id }) => `
export const ${id} = defineEventNode<${id}Signal>({
  id: '${id}',
  description: 'TODO: いつ発火するかを書く',
  event: ServerEvent.${id.replace(/^On/, '')},
  outputs: {
    // TODO: 出力ポートを宣言する（宣言順がポート順になる）
    player: { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    // TODO: シグナルの各フィールドを出力へ流す
    o.player.next(ev.rawPlayer)
  },
})
`,
  command: ({ id }) => `
export const ${id} = defineCommandNode({
  id: '${id}',
  color: COLOR,
  inputs: {
    // TODO: trigger の後ろに並ぶ入力を宣言する
  },
  run: async ({ world }, inputs, out) => {
    // TODO: world / player を使って処理する
    out.done.next(true)
  },
})
`,
  query: ({ id }) => `
export const ${id} = defineQueryNode({
  id: '${id}',
  color: COLOR,
  outputs: {
    // TODO: 取得した値を流す出力を宣言する
    value: { description: 'TODO' },
  },
  run: async ({ world }, _in, out) => {
    // TODO: world / player から値を取る
    out.value.next(null)
  },
})
`,
  agent: ({ id }) => `
export const ${id} = defineAgentNode({
  id: '${id}',
  description: 'TODO: エージェントに何をさせるかを書く',
  run: async (agent, inputs, out) => {
    // TODO: agent を操作する
    out.done.next(true)
  },
})
`,
}

function renderNode(opts) {
  return TEMPLATES[opts.kind](opts)
}

/** _i18n/en_US.json に入れるエントリ雛形 */
function renderI18n({ kind, id }) {
  const base = {
    displayName: id,
    menuDisplayName: id,
    description: 'TODO: describe what this node does',
    inputs: {},
    outputs: {},
  }
  if (kind === 'event') {
    base.inputs.world = { name: 'world', description: 'World output from the Minecraft Connect node' }
    base.outputs.player = { name: 'player', description: 'WorldPlayer object → pass to the player info node' }
  } else {
    base.inputs.trigger = { name: 'trigger', description: 'Trigger (optional)' }
    base.outputs.done = { name: 'done', description: 'Emits true when finished' }
  }
  if (kind === 'query') {
    delete base.outputs.done
    base.outputs.value = { name: 'value', description: 'TODO' }
  }
  return base
}

// ── CLI ──────────────────────────────────────────────────────────

function main() {
  let opts
  try {
    opts = parseArgs(process.argv.slice(2))
  } catch (e) {
    console.error(`✗ ${e.message}`)
    console.error('')
    console.error('使い方: npm run new-node -- --kind <event|command|query|agent> --id <NodeId>')
    console.error('  例:  npm run new-node -- --kind event --id OnPlayerSneak')
    return 1
  }

  const relFile = opts.file ?? DEFAULT_FILES[opts.kind]
  const target = path.join(REPO_ROOT, '_nodes', relFile)
  if (!fs.existsSync(target)) {
    console.error(`✗ 追記先が見つかりません: ${relFile}`)
    return 1
  }

  const source = fs.readFileSync(target, 'utf8')
  if (new RegExp(`export const ${opts.id}\\b`).test(source)) {
    console.error(`✗ ${opts.id} は ${relFile} に既にあります`)
    return 1
  }

  fs.writeFileSync(target, source.replace(/\s*$/, '\n') + renderNode(opts), 'utf8')
  console.log(`✓ ${relFile} に ${opts.id} の雛形を追記`)

  const i18nPath = path.join(REPO_ROOT, '_nodes/_i18n/en_US.json')
  const i18n = JSON.parse(fs.readFileSync(i18nPath, 'utf8'))
  if (i18n[opts.id]) {
    console.log(`  （_i18n/en_US.json には既にエントリがあるので触りません）`)
  } else {
    i18n[opts.id] = renderI18n(opts)
    fs.writeFileSync(i18nPath, `${JSON.stringify(i18n, null, 2)}\n`, 'utf8')
    console.log(`✓ _i18n/en_US.json に ${opts.id} のエントリ雛形を追記`)
  }

  console.log('')
  console.log('次の手順:')
  console.log(`  1. ${relFile} の TODO を埋める`)
  console.log(`  2. _i18n/en_US.json の ${opts.id} を埋める（他28ロケールは英語フォールバックするので任意）`)
  console.log('  3. npm run gen:index   … index.flyde.ts に反映')
  console.log('  4. npm run contract:update … 公開面の golden を更新')
  console.log('  5. npm test && npm run typecheck')
  return 0
}

if (require.main === module) process.exit(main())

module.exports = { parseArgs, renderNode, renderI18n, KINDS, DEFAULT_FILES }
