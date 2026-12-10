import type { CodeNode } from '@flyde/core'
import { BLOCK_ALL, ITEM_ALL, MOB_ALL, enumOpts } from '../../utils/_catalog.ts'
import { ENUM_KINDS, SELECTABLE_ENUM_KINDS } from '../_enums.ts'

const STYLE = { color: '#767676' }

/** kind ごとの既定値。公開面なので変えないこと */
const DEFAULTS: Record<string, string> = {
  TravelMethod:     'Walk',
  TeleportCause:    'Command',
  MobInteraction:   'Feeding',
  ItemUseMethod:    'Use',
  ItemAcqMethod:    'Pickedup',
  EquipSlot:        'Head',
  BlockBreakMethod: 'Player',
  BlockPlaceMethod: 'Player',
  DamageCause:      'Fall',
  ItemUseAction:    'Eat',
  EntityType:       'Chicken',
}

/** kind ごとの説明文。公開面なので変えないこと */
const DESCRIPTIONS: Record<string, string> = {
  TravelMethod:     'Travel method',
  TeleportCause:    'Teleport cause',
  MobInteraction:   'Mob interaction type',
  ItemUseMethod:    'Item use method',
  ItemAcqMethod:    'Item acquisition method',
  EquipSlot:        'Equipment slot',
  BlockBreakMethod: 'Block break method',
  BlockPlaceMethod: 'Block place method',
  DamageCause:      'Damage cause',
  ItemUseAction:    'Item use action',
  EntityType:       'Entity type',
}

/** イベント値の kind ごとに、条件付きの select 入力を作る */
function enumInputs(): Record<string, any> {
  const inputs: Record<string, any> = {}
  for (const kind of SELECTABLE_ENUM_KINDS) {
    inputs[kind] = {
      description: DESCRIPTIONS[kind],
      condition: `type === '${kind}'`,
      defaultValue: DEFAULTS[kind],
      editorType: 'select',
      editorTypeData: { options: enumOpts(kind) },
    }
  }
  return inputs
}

export const Selector: CodeNode = {
  id: 'Selector',
  displayName: 'Selector',
  menuDisplayName: 'Selector',
  icon: 'hand-pointer',
  defaultStyle: STYLE,
  inputs: {
    type: {
      description: 'Type of value to select',
      defaultValue: 'block',
      editorType: 'select',
      editorTypeData: { options: ENUM_KINDS },
    },
    block: {
      description: 'Block ID',
      condition: "type === 'block'",
      defaultValue: 'minecraft:stone',
      editorType: 'select',
      editorTypeData: { options: BLOCK_ALL },
    },
    item: {
      description: 'Item ID',
      condition: "type === 'item'",
      defaultValue: 'minecraft:apple',
      editorType: 'select',
      editorTypeData: { options: ITEM_ALL },
    },
    mob: {
      description: 'Mob (entity) ID',
      condition: "type === 'mob'",
      defaultValue: 'minecraft:cow',
      editorType: 'select',
      editorTypeData: { options: MOB_ALL },
    },
    ...enumInputs(),
  },
  outputs: {
    value: { description: 'Selected value (block/item/mob ID or event value)' },
  },
  run: (inputs, { value }) => {
    const s = String(inputs['type'])
    if      (s === 'block') value.next(String(inputs['block']))
    else if (s === 'item')  value.next(String(inputs['item']))
    else if (s === 'mob')   value.next(String(inputs['mob']))
    else                    value.next(String(inputs[s]))
  },
}
