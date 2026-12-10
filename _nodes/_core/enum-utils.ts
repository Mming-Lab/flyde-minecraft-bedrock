/**
 * 後方互換の再 export。実体は _enums.ts に移した。
 * 既存の import 元（events/*.ts）を一度に書き換えないためのブリッジ。
 */
export { toEnumString } from './_enums.ts'
