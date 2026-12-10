const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../../scripts/lib/ts-require')
const { EVENT_ENUMS, toEnumString, ENUM_KINDS } = require('./_enums')

test('種別プルダウンは現行の11項目と完全一致する', () => {
  assert.deepEqual(ENUM_KINDS, [
    { value: 'block',            label: 'Block' },
    { value: 'item',             label: 'Item' },
    { value: 'mob',              label: 'Mob' },
    { value: 'TravelMethod',     label: 'Travel Method' },
    { value: 'TeleportCause',    label: 'Teleport Cause' },
    { value: 'MobInteraction',   label: 'Mob Interaction' },
    { value: 'ItemUseMethod',    label: 'Item Use Method' },
    { value: 'ItemAcqMethod',    label: 'Item Acq Method' },
    { value: 'EquipSlot',        label: 'Equip Slot' },
    { value: 'BlockBreakMethod', label: 'Block Break' },
    { value: 'BlockPlaceMethod', label: 'Block Place' },
  ])
})

test('数値→名前の変換が現行と一致する', () => {
  assert.equal(toEnumString('TravelMethod', 0), 'Walk')
  assert.equal(toEnumString('TravelMethod', 11), 'Teleport')
  assert.equal(toEnumString('TeleportCause', 1), 'Projectile')
  assert.equal(toEnumString('TeleportCause', 4), 'Behavior')
  assert.equal(toEnumString('MobInteraction', 1), 'Breeding')
  assert.equal(toEnumString('MobInteraction', 16), 'Commanding')
  assert.equal(toEnumString('ItemUseMethod', 0), 'Use')
  assert.equal(toEnumString('ItemUseMethod', 1), 'Place')
  assert.equal(toEnumString('ItemAcqMethod', 1), 'Pickedup')
  assert.equal(toEnumString('ItemAcqMethod', 13), 'Container')
  assert.equal(toEnumString('EquipSlot', 1), 'Offhand')
  assert.equal(toEnumString('EquipSlot', 5), 'Feet')
  assert.equal(toEnumString('BlockBreakMethod', 0), 'Player')
  assert.equal(toEnumString('BlockBreakMethod', 4), 'Other')
  assert.equal(toEnumString('DamageCause', 5), 'Fall')
  assert.equal(toEnumString('biome', 0), 'Ocean')
  assert.equal(toEnumString('biome', 180), 'BasaltDeltas')
})

test('BlockPlaceMethod は socket-be 2.8.1 に準拠する', () => {
  // 以前は 1 を 'Other' としていたが、ライブラリの BlockPlacementMethod は
  // 1 を 'Command'（コマンドによる設置）としている。こちらが実態に即している。
  assert.equal(toEnumString('BlockPlaceMethod', 0), 'Player')
  assert.equal(toEnumString('BlockPlaceMethod', 1), 'Command')
})

test('BlockPlaceMethod の選択肢も Command になっている', () => {
  require('../../scripts/lib/ts-require')
  const { enumOpts } = require('../utils/_catalog')
  const values = enumOpts('BlockPlaceMethod').map(o => o.value)
  assert.deepEqual(values, ['Player', 'Command'], '_maps の ENUM が追従していない')
})

test('未知の kind / 値は数値の文字列を返す', () => {
  assert.equal(toEnumString('NoSuchKind', 3), '3')
  assert.equal(toEnumString('TravelMethod', 9999), '9999')
  assert.equal(toEnumString('biome', 9999), '9999')
})

test('ライブラリ enum を持つ kind は全値が引ける', () => {
  const sb = require('socket-be')
  const backed = {
    TravelMethod: 'TravelMethod',
    TeleportCause: 'TeleportationCause',
    MobInteraction: 'MobInteractionType',
    ItemUseMethod: 'ItemInteractMethod',
    ItemAcqMethod: 'ItemAcquisitionMethod',
    EquipSlot: 'PlayerEquipmentSlot',
    BlockPlaceMethod: 'BlockPlacementMethod',
    DamageCause: 'DamageCause',
  }
  for (const [kind, libName] of Object.entries(backed)) {
    for (const [name, value] of Object.entries(sb[libName])) {
      if (typeof value !== 'number') continue
      assert.equal(toEnumString(kind, value), name, `${kind}.${name} (${value}) が引けない`)
    }
  }
})

test('EVENT_ENUMS は全 kind を持つ', () => {
  assert.deepEqual(Object.keys(EVENT_ENUMS).sort(), [
    'BlockBreakMethod', 'BlockPlaceMethod', 'DamageCause', 'EquipSlot',
    'ItemAcqMethod', 'ItemUseMethod', 'MobInteraction', 'TeleportCause',
    'TravelMethod', 'biome',
  ])
})

test('enum-utils は後方互換の再exportを保つ', () => {
  const { toEnumString: legacy } = require('./enum-utils')
  assert.equal(legacy('MobInteraction', 8), 'Feeding')
  assert.equal(legacy('biome', 56), 'MangroveSwamp')
})
