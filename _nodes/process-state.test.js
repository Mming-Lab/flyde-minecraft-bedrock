const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../scripts/lib/ts-require')
const { processState, onceInProcess } = require('./process-state')

test('process オブジェクトを介して値を読み書きする', () => {
  processState.port = 12345
  assert.equal(processState.port, 12345)
  assert.equal(process.__fmcPort, 12345, 'process に載っていない（モジュール再読込で失われる）')
})

test('未設定のキーは undefined', () => {
  delete process.__fmcWorld
  assert.equal(processState.world, undefined)
})

test('null を入れたら null が読める', () => {
  processState.world = null
  assert.equal(processState.world, null)
})

test('onceInProcess は同じキーで1回しか実行しない', () => {
  delete process.__fmcTestFlag
  let count = 0
  const bump = () => { count++ }
  onceInProcess('testFlag', bump)
  onceInProcess('testFlag', bump)
  onceInProcess('testFlag', bump)
  assert.equal(count, 1, 'モジュール再読込時の重複登録を防げていない')
})

test('onceInProcess は実行したかどうかを返す', () => {
  delete process.__fmcAnotherFlag
  assert.equal(onceInProcess('anotherFlag', () => {}), true)
  assert.equal(onceInProcess('anotherFlag', () => {}), false)
})
