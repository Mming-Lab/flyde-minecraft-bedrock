import type { CodeNode } from '@flyde/core'
import type { Agent, ServerEvent, World } from 'socket-be'
import { getCurrentContext, setCurrentContext } from '../context-manager.ts'
import { getCurrentWorld } from '../ws-server.ts'

/**
 * ノード種別ごとの定義ヘルパー。
 *
 * 各ノードは「何が違うか」だけを書く。定型部分（アイコン・色・world 入力・
 * ハンドラ登録と解除・コンテキスト設定）はここが持つ。
 *
 * 設計方針：宣言から CodeNode への素直な変換だけを行う。条件分岐で挙動が
 * 変わる多機能ヘルパーにはしない。1ノードの定義が、このファイルを読まなくても
 * 意味が分かることを優先する。
 */

const EVENT_STYLE = { color: '#25567D' }
const WORLD_INPUT = { description: 'World output from MinecraftConnect node' }

type PortSpec = { description?: string }

export interface EventNodeSpec<Signal = any> {
  /** node id。displayName / menuDisplayName も同じ値になる */
  id: string
  description?: string
  /** 購読する socket-be のイベント */
  event: ServerEvent
  /** 宣言順がそのまま出力ポートの順序になる */
  outputs: Record<string, PortSpec>
  /**
   * シグナルから各出力へ値を流す。
   * out は outputs で宣言したキーを持つ。
   */
  emit: (ev: Signal, out: Record<string, { next: (v: unknown) => void }>) => void
  /**
   * コンテキストに入れるプレイヤーをシグナルのどのフィールドから取るか。
   * チャット・タイトル・メッセージ系は送信者が主体なので 'sender'。
   */
  actor?: 'player' | 'sender'
}

/**
 * イベントノードを作る。
 *
 * world 入力はワイヤーを繋ぐためのハンドルで、値そのものは使わない
 * （socket-be の World は Flyde の IPC でシリアライズできないため、
 * 実体は ws-server のシングルトンから取る）。
 */
export function defineEventNode<Signal = any>(spec: EventNodeSpec<Signal>): CodeNode {
  const { id, description, event, outputs, emit, actor = 'player' } = spec

  return {
    id,
    displayName: id,
    menuDisplayName: id,
    ...(description !== undefined ? { description } : {}),
    icon: 'bolt',
    defaultStyle: EVENT_STYLE,
    completionOutputs: [],
    inputs: { world: WORLD_INPUT },
    outputs,
    run: (_inputs, out, adv) => {
      const world = getCurrentWorld()
      if (!world) {
        throw new Error('Not connected to Minecraft. Please connect first.')
      }
      const handler = (ev: any) => {
        const player = actor === 'sender' ? ev.sender : ev.player
        if (player) setCurrentContext(world, player)
        emit(ev as Signal, out as Record<string, { next: (v: unknown) => void }>)
      }
      world.server.on(event, handler)
      adv.onCleanup(() => world.server.remove(event, handler))
    },
  }
}

// ── エージェント系 ────────────────────────────────────────────────

const AGENT_STYLE = { color: '#D83B01' }
const TRIGGER_INPUT = { description: 'Trigger (optional)' }

/** 方向の選択肢。agents.ts の複数ノードで共有する */
export const DIRECTION_OPTIONS = [
  { label: 'Forward', value: 'forward' },
  { label: 'Back',    value: 'back' },
  { label: 'Left',    value: 'left' },
  { label: 'Right',   value: 'right' },
  { label: 'Up',      value: 'up' },
  { label: 'Down',    value: 'down' },
]

export const TURN_OPTIONS = [
  { label: 'Left',  value: 'left' },
  { label: 'Right', value: 'right' },
]

export interface AgentNodeSpec {
  /** node id。displayName / menuDisplayName も同じ値になる */
  id: string
  description?: string
  /** trigger の後ろに並ぶ追加入力。宣言順がポート順になる */
  inputs?: Record<string, any>
  /** 省略すると { done: {} } */
  outputs?: Record<string, PortSpec>
  /** agent は getOrCreateAgent() 済み。world はコマンドを直接撃ちたいとき用 */
  run: (
    agent: Agent,
    inputs: Record<string, unknown>,
    outputs: Record<string, { next: (v: unknown) => void }>,
    world: World,
  ) => Promise<void>
}

/**
 * エージェントノードを作る。
 * getCurrentContext() と getOrCreateAgent() の定型をここが持つ。
 */
export function defineAgentNode(spec: AgentNodeSpec): CodeNode {
  const { id, description, inputs = {}, outputs = { done: {} }, run } = spec

  return {
    id,
    displayName: id,
    menuDisplayName: id,
    ...(description !== undefined ? { description } : {}),
    icon: 'robot',
    defaultStyle: AGENT_STYLE,
    inputs: { trigger: TRIGGER_INPUT, ...inputs },
    outputs,
    run: async (nodeInputs, nodeOutputs) => {
      const { world } = getCurrentContext()
      const agent = await world.getOrCreateAgent()
      await run(
        agent,
        nodeInputs as Record<string, unknown>,
        nodeOutputs as Record<string, { next: (v: unknown) => void }>,
        world,
      )
    },
  }
}
