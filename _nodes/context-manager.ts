import type { World, Player } from 'socket-be'
import { processState } from './process-state.ts'

interface McContext {
  world: World
  player: Player
}

/**
 * 現在操作対象の world と player を保持する（教室用途＝1人ずつ使用が前提）。
 *
 * イベントノードがハンドラ内で setCurrentContext() を呼び、
 * コマンドノードが getCurrentContext() で取り出す。
 * 状態は process に置いてフロー再起動をまたいで保つ（process-state.ts）。
 */

export function setCurrentContext(world: World, player: Player): void {
  processState.context = { world, player }
}

export function getCurrentContext(): McContext {
  const ctx = processState.context
  if (!ctx) throw new Error('Not connected to Minecraft. Please connect first.')
  return ctx
}

export function clearCurrentContext(): void {
  processState.context = null
}
