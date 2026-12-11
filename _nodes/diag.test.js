const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
require('../scripts/lib/ts-require')

test('require しただけでは logs/ を作らない', () => {
  // import 時に mkdir すると、ログを1行も出さないスクリプト（contract など）でも
  // logs/ が生える。書き込み時まで遅延させる。
  const src = fs.readFileSync(path.join(__dirname, 'diag.ts'), 'utf8')
  const topLevel = src.split('\n').filter(l => /^mkdirSync\(/.test(l))
  assert.deepEqual(topLevel, [], 'トップレベルで mkdirSync している')
})

test('diagLog は書き込めるし例外を投げない', () => {
  const { diagLog } = require('./diag')
  assert.doesNotThrow(() => diagLog('ERROR', 'test', 'diag self-test'))
})
