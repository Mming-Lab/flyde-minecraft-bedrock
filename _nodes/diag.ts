import { appendFileSync, mkdirSync, readFileSync } from 'fs'
import { join } from 'path'
import type { CodeNode } from '@flyde/core'
import { processState } from './process-state.ts'

const LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 } as const
type LogLevel = keyof typeof LEVELS

function loadLogLevel(): LogLevel {
  try {
    const config = JSON.parse(readFileSync(join(process.cwd(), 'flyde-mc.config.json'), 'utf8'))
    if (config.logLevel in LEVELS) return config.logLevel as LogLevel
  } catch {}
  return 'INFO'
}

const currentLevel = LEVELS[loadLogLevel()]

const logsDir = join(process.cwd(), 'logs')

// logs/ は最初に書き込むときに作る。import しただけで作ると、ログを1行も
// 出さないスクリプト（contract / lint など）でも logs/ が生えてしまう。
let logsDirReady = false
function ensureLogsDir(): void {
  if (logsDirReady) return
  mkdirSync(logsDir, { recursive: true })
  logsDirReady = true
}

// モジュールが複数インスタンスでロードされても同一ファイルに書き続けるよう
// セッション開始時のファイルパスを process に退避して共有する
const LOG_FILE: string = (() => {
  if (!processState.logFile) {
    const stamp = new Date().toISOString().slice(0, 19).replace('T', '_').replace(/:/g, '-')
    processState.logFile = join(logsDir, `flyde-mc-${stamp}_1.log`)
  }
  return processState.logFile
})()

export function diagLog(level: LogLevel, prefix: string, msg: string): void {
  if (LEVELS[level] < currentLevel) return
  const line = `[${new Date().toISOString()}] [${level}] [${prefix}] ${msg}\n`
  try { appendFileSync(LOG_FILE, line) } catch {}
}

function safeStringify(v: unknown): string {
  try { return JSON.stringify(v) } catch { return String(v) }
}

export function withDiagLog(node: CodeNode): CodeNode {
  if (currentLevel > LEVELS.DEBUG) return node
  return {
    ...node,
    run: (inputs, outputs, adv) => {
      diagLog('DEBUG', node.id, `IN: ${safeStringify(inputs)}`)
      const wrapped = Object.fromEntries(
        Object.entries(outputs as Record<string, any>).map(([k, pin]) => [
          k,
          { next: (v: unknown) => { diagLog('DEBUG', node.id, `OUT[${k}]: ${safeStringify(v)}`); pin.next(v) } }
        ])
      )
      return (node.run as any)(inputs, wrapped, adv)
    }
  }
}
