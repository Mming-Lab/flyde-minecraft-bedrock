import type { Player, Server, World } from 'socket-be'

/**
 * フロー再起動をまたいで生き残る状態の置き場。
 *
 * Flyde はフロー再起動時にモジュールキャッシュをクリアして再 require するため、
 * モジュールスコープの変数（シングルトン）はそのたびに初期化される。
 * `process` オブジェクトは同一 OS プロセス内で生き続けるので、そこへ退避する。
 *
 * 以前は各ファイルが `(process as any).__fmcXxx` を直接触っていた。キー名の
 * typo がコンパイルで止まらず、どのキーが存在するのかも追えなかったため、
 * 型付きのアクセサに集約している。
 */

export interface ProcessState {
  /** McContext（world + player）*/
  context: { world: World; player: Player } | null
  /** WebSocket サーバーインスタンス */
  server: Server | null
  /** 接続中の World */
  world: World | null
  /** 使用中のポート番号 */
  port: number
  /** セッションのログファイルパス */
  logFile: string
  /** MinecraftConnect ノードが実行中か */
  connectRunning: boolean
}

const PREFIX = '__fmc'

/** キー名 → process 上のプロパティ名（`port` → `__fmcPort`）*/
function propName(key: string): string {
  return PREFIX + key.charAt(0).toUpperCase() + key.slice(1)
}

const store = process as unknown as Record<string, unknown>

/**
 * process を介して読み書きするストア。
 * `processState.world = w` が `process.__fmcWorld = w` と等価になる。
 */
export const processState = new Proxy({} as ProcessState, {
  get: (_target, key: string) => store[propName(key)],
  set: (_target, key: string, value) => {
    store[propName(key)] = value
    return true
  },
}) as ProcessState

/**
 * 同一プロセス内で1回だけ実行する。モジュールが再読込されても再実行しない。
 * シグナルハンドラなど、重複登録すると困るものの登録に使う。
 *
 * @returns 実際に実行したら true、既に実行済みなら false
 */
export function onceInProcess(key: string, fn: () => void): boolean {
  const flag = `${propName(key)}Registered`
  if (store[flag]) return false
  store[flag] = true
  fn()
  return true
}
