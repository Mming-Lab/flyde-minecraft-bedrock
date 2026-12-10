import {
  ServerEvent,
  type ItemAcquiredSignal,
  type ItemCraftedSignal,
  type ItemDroppedSignal,
  type ItemEquippedSignal,
  type ItemInteractedSignal,
  type ItemSmeltedSignal,
  type ItemUsedSignal,
  type ItemTradedSignal,
} from 'socket-be'
import { defineEventNode } from '../_define.ts'
import { toEnumString } from '../_enums.ts'

export const OnItemInteracted = defineEventNode<ItemInteractedSignal>({
  id: 'OnItemInteracted',
  description: 'プレイヤーがアイテムを使用したとき発火する',
  event: ServerEvent.ItemInteracted,
  outputs: {
    item:       { description: '[nullable] Held item. null if no item' },
    player:     { description: 'WorldPlayer object → pass to player info node' },
    use_method: { description: 'Item use method name' },
  },
  emit: (ev, o) => {
    o.item.next(ev.itemStack ?? null)
    o.player.next(ev.rawPlayer)
    o.use_method.next(toEnumString('ItemUseMethod', ev.method))
  },
})

export const OnItemAcquired = defineEventNode<ItemAcquiredSignal>({
  id: 'OnItemAcquired',
  description: 'プレイヤーがアイテムを取得したとき発火する',
  event: ServerEvent.ItemAcquired,
  outputs: {
    count:      { description: 'Number of items acquired' },
    item:       { description: 'Item type → pass to item type info node' },
    player:     { description: 'WorldPlayer object → pass to player info node' },
    acq_method: { description: 'Item acquisition method name' },
  },
  emit: (ev, o) => {
    o.count.next(ev.acquiredAmount)
    o.item.next(ev.itemType)
    o.player.next(ev.rawPlayer)
    o.acq_method.next(toEnumString('ItemAcqMethod', ev.acquisitionMethod))
  },
})

export const OnItemCrafted = defineEventNode<ItemCraftedSignal>({
  id: 'OnItemCrafted',
  description: 'プレイヤーがアイテムをクラフトしたとき発火する',
  event: ServerEvent.ItemCrafted,
  outputs: {
    item:       { description: 'Item stack (crafted item) → pass to item stack info node' },
    player:     { description: 'WorldPlayer object → pass to player info node' },
    used_table: { description: 'Whether a crafting table was used (true/false)' },
  },
  emit: (ev, o) => {
    o.item.next(ev.craftedItemStack)
    o.player.next(ev.rawPlayer)
    o.used_table.next(ev.usedCraftingTable)
  },
})

export const OnItemEquipped = defineEventNode<ItemEquippedSignal>({
  id: 'OnItemEquipped',
  description: 'プレイヤーがアイテムを装備したとき発火する',
  event: ServerEvent.ItemEquipped,
  outputs: {
    item:       { description: 'Item stack → pass to item stack info node' },
    player:     { description: 'WorldPlayer object → pass to player info node' },
    equip_slot: { description: 'Equipment slot name' },
  },
  emit: (ev, o) => {
    o.item.next(ev.itemStack)
    o.player.next(ev.rawPlayer)
    o.equip_slot.next(toEnumString('EquipSlot', ev.slot))
  },
})

export const OnItemSmelted = defineEventNode<ItemSmeltedSignal>({
  id: 'OnItemSmelted',
  description: 'プレイヤーがアイテムを精錬したとき発火する',
  event: ServerEvent.ItemSmelted,
  outputs: {
    item:   { description: 'Item type (smelted item) → pass to item type info node' },
    player: { description: 'WorldPlayer object → pass to player info node' },
    fuel:   { description: 'Item type (fuel item) → pass to item type info node' },
  },
  emit: (ev, o) => {
    o.item.next(ev.smeltedItemType)
    o.player.next(ev.rawPlayer)
    o.fuel.next(ev.fueledItemType)
  },
})

export const OnItemTraded = defineEventNode<ItemTradedSignal>({
  id: 'OnItemTraded',
  event: ServerEvent.ItemTraded,
  outputs: {
    item:        { description: 'Item stack (received item) → pass to item stack info node' },
    villager:    { description: 'WorldVillager object → pass to villager info node' },
    player:      { description: 'WorldPlayer object → pass to player info node' },
    payment_a:   { description: 'Item type (payment item A) → pass to item type info node' },
    payment_b:   { description: '[nullable] Item type (payment item B). null if unused' },
    player_xp:   { description: 'Emerald count held by player after trade' },
    villager_xp: { description: 'Emerald count held by villager after trade' },
  },
  emit: (ev, o) => {
    o.item.next(ev.receivedItemStack)
    o.villager.next(ev.trader)
    o.player.next(ev.rawPlayer)
    o.payment_a.next(ev.itemTypeA)
    o.payment_b.next(ev.itemTypeB ?? null)
    o.player_xp.next(ev.playerEmeraldCount)
    o.villager_xp.next(ev.traderEmeraldCount)
  },
})

export const OnItemUsed = defineEventNode<ItemUsedSignal>({
  id: 'OnItemUsed',
  description: 'プレイヤーがアイテムを使ったとき発火する',
  event: ServerEvent.ItemUsed,
  outputs: {
    item:       { description: 'Item type → pass to item type info node' },
    use_action: { description: 'How the item was used (Eat / Attack / Throw etc.)' },
    count:      { description: 'Number of items used' },
    player:     { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    o.item.next(ev.item)
    o.use_action.next(toEnumString('ItemUseAction', ev.useMethod))
    o.count.next(ev.count)
    o.player.next(ev.rawPlayer)
  },
})

export const OnItemDropped = defineEventNode<ItemDroppedSignal>({
  id: 'OnItemDropped',
  description: 'プレイヤーがアイテムを捨てたとき発火する',
  event: ServerEvent.ItemDropped,
  outputs: {
    item:   { description: 'Item type → pass to item type info node' },
    count:  { description: 'Number of items dropped' },
    player: { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    o.item.next(ev.item)
    o.count.next(ev.count)
    o.player.next(ev.rawPlayer)
  },
})
