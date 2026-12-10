import type { CodeNode } from '@flyde/core'
import { BLOCK_ID_TO, ITEM_ID_TO, MOB_ID_TO, getEnumLabel } from '../../utils/_catalog.ts'
import { ENUM_KINDS } from '../_enums.ts'

/** LocaleName だけ先頭3つのラベルが "... ID" になっている（公開面なので維持） */
const CATALOG_LABELS: Record<string, string> = {
  block: 'Block ID',
  item:  'Item ID',
  mob:   'Mob ID',
}

const STYLE = { color: '#767676' }

export const LocaleName: CodeNode = {
  id: 'ToJa',
  displayName: 'LocaleName',
  menuDisplayName: 'LocaleName',
  icon: 'language',
  defaultStyle: STYLE,
  inputs: {
    value: { description: 'Minecraft ID (e.g. "minecraft:stone") or event value (e.g. "Walk")' },
    type: {
      description: 'Lookup type',
      defaultValue: 'block',
      editorType: 'select',
      // 先頭3つのラベルだけ Selector と異なる（"Block" ではなく "Block ID"）。
      // 公開面なので現行の文字列を維持する。
      editorTypeData: {
        options: ENUM_KINDS.map(o =>
          CATALOG_LABELS[o.value] ? { value: o.value, label: CATALOG_LABELS[o.value] } : o
        ),
      },
    },
  },
  outputs: {
    name: { description: 'Localized name (returns input value if not found)' },
  },
  run: ({ value, type }, { name }) => {
    const v = String(value)
    const k = String(type)
    let result: string | undefined
    if (k === 'block' || k === 'item' || k === 'mob') {
      const order = k === 'item' ? [ITEM_ID_TO, BLOCK_ID_TO, MOB_ID_TO]
                  : k === 'mob'  ? [MOB_ID_TO,  ITEM_ID_TO,  BLOCK_ID_TO]
                  :                [BLOCK_ID_TO, ITEM_ID_TO,  MOB_ID_TO]
      result = order.reduce<string | undefined>((found, map) => found ?? map[v], undefined)
    } else {
      result = getEnumLabel(k, v)
    }
    name.next(result ?? v)
  },
}
