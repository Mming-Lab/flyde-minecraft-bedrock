import {
  ServerEvent,
  type BlockBrokenSignal,
  type BlockPlacedSignal,
} from 'socket-be'
import { defineEventNode } from '../_define.ts'
import { toEnumString } from '../_enums.ts'

export const OnBlockBroken = defineEventNode<BlockBrokenSignal>({
  id: 'OnBlockBroken',
  description: 'ブロックが破壊されたとき発火する',
  event: ServerEvent.BlockBroken,
  outputs: {
    block:          { description: 'BlockType object → pass to block info node' },
    player:         { description: 'WorldPlayer object → pass to player info node' },
    destroy_method: { description: 'Block destruction method name' },
    item:           { description: '[nullable] Held item before breaking. null if bare-handed' },
  },
  emit: (ev, o) => {
    o.block.next(ev.brokenBlockType)
    o.player.next(ev.rawPlayer)
    o.destroy_method.next(toEnumString('BlockBreakMethod', ev.destructionMethod))
    o.item.next(ev.itemStackBeforeBreak ?? null)
  },
})

export const OnBlockPlaced = defineEventNode<BlockPlacedSignal>({
  id: 'OnBlockPlaced',
  description: 'ブロックが設置されたとき発火する',
  event: ServerEvent.BlockPlaced,
  outputs: {
    block:        { description: 'BlockType object → pass to block info node' },
    player:       { description: 'WorldPlayer object → pass to player info node' },
    underwater:   { description: 'Whether placed underwater (true/false)' },
    place_method: { description: 'Block placement method name' },
    item:         { description: 'Held item before placing → pass to item info node' },
  },
  // socket-be 2.8 以降、コマンドによる設置ではプレイヤー関連が undefined になる
  emit: (ev, o) => {
    o.block.next(ev.placedBlockType)
    o.player.next(ev.rawPlayer ?? null)
    o.underwater.next(ev.placedUnderwater ?? null)
    o.place_method.next(toEnumString('BlockPlaceMethod', ev.placementMethod))
    o.item.next(ev.itemStackBeforePlace ?? null)
  },
})
