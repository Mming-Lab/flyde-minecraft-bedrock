import {
  BlockPlacementMethod,
  DamageCause,
  EntityTypeId,
  ItemUseMethod,
  ItemAcquisitionMethod,
  ItemInteractMethod,
  MobInteractionType,
  PlayerEquipmentSlot,
  TeleportationCause,
  TravelMethod,
} from 'socket-be'

/**
 * イベント値（数値）と英語キー名の対応を1箇所にまとめたレジストリ。
 *
 * これまで同じ語彙が3箇所に散っていた：
 *   enum-utils.ts の手書き数値マップ / selectors.ts の種別リスト /
 *   converters.ts の種別リスト（selectors と完全に同じ内容の二重定義）
 *
 * 数値マップは原則 socket-be の enum から逆引きを生成する。手書きだと
 * ライブラリ側に値が増えたときに取りこぼすため。
 */

type EnumValues = Record<number, string>

/** socket-be の数値 enum から 数値→名前 の逆引きを作る */
function reverse(libEnum: object): EnumValues {
  return Object.fromEntries(
    Object.entries(libEnum)
      .filter(([, value]) => typeof value === 'number')
      .map(([name, value]) => [value as number, name])
  )
}

// ── ライブラリに対応 enum が無いもの（手書きを残す）────────────────

/** BlockBrokenSignal.destructionMethod は socket-be では素の number */
const BLOCK_BREAK_METHOD: EnumValues = {
  0: 'Player',
  1: 'Explosion',
  2: 'Mob',
  3: 'Piston',
  4: 'Other',
}

/** 対応する enum がライブラリに無い（Minecraft のバイオームID） */
const BIOME_NAMES: EnumValues = {
  0: 'Ocean', 1: 'Plains', 2: 'Desert', 3: 'ExtremeHills', 4: 'Forest',
  5: 'Taiga', 6: 'Swampland', 7: 'River', 8: 'Hell', 9: 'TheEnd',
  10: 'LegacyFrozenOcean', 11: 'FrozenRiver', 12: 'IcePlains', 13: 'IceMountains',
  14: 'MushroomIsland', 15: 'MushroomIslandShore', 16: 'Beach', 17: 'DesertHills',
  18: 'ForestHills', 19: 'TaigaHills', 20: 'ExtremeHillsEdge', 21: 'Jungle',
  22: 'JungleHills', 23: 'JungleEdge', 24: 'DeepOcean', 25: 'StoneBeach',
  26: 'ColdBeach', 27: 'BirchForest', 28: 'BirchForestHills', 29: 'RoofedForest',
  30: 'ColdTaiga', 31: 'ColdTaigaHills', 32: 'MegaTaiga', 33: 'MegaTaigaHills',
  34: 'ExtremeHillsPlusTrees', 35: 'Savanna', 36: 'SavannaPlateau', 37: 'Mesa',
  38: 'MesaPlateauStone', 39: 'MesaPlateau', 40: 'WarmOcean', 41: 'LukewarmOcean',
  42: 'ColdOcean', 43: 'DeepWarmOcean', 44: 'DeepLukewarmOcean', 45: 'DeepColdOcean',
  46: 'DeepFrozenOcean', 47: 'FrozenPeaks', 48: 'SnowySlopes', 49: 'StonyPeaks',
  50: 'JaggedPeaks', 51: 'Meadow', 52: 'Grove', 53: 'LushCaves',
  54: 'DripstoneCaves', 55: 'DeepDark', 56: 'MangroveSwamp', 57: 'CherryGrove',
  58: 'PaleGarden',
  129: 'SunflowerPlains', 130: 'DesertMutated', 131: 'ExtremeHillsMutated',
  132: 'FlowerForest', 133: 'TaigaMutated', 134: 'SwamplandMutated',
  140: 'IcePlainsSpikes', 149: 'JungleMutated', 151: 'JungleEdgeMutated',
  155: 'BirchForestMutated', 156: 'BirchForestHillsMutated', 157: 'RoofedForestMutated',
  158: 'ColdTaigaMutated', 160: 'RedwoodTaigaMutated', 161: 'RedwoodTaigaHillsMutated',
  162: 'ExtremeHillsPlusTreesMutated', 163: 'SavannaMutated', 164: 'SavannaPlateauMutated',
  165: 'MesaBryce', 166: 'MesaPlateauStoneMutated', 167: 'MesaPlateauMutated',
  168: 'BambooJungle', 169: 'BambooJungleHills', 177: 'SoulsandValley',
  178: 'CrimsonForest', 179: 'WarpedForest', 180: 'BasaltDeltas',
}

// ── レジストリ本体 ────────────────────────────────────────────────

/**
 * kind 名 → { label: 選択肢に出す英語ラベル, values: 数値→英語キー名 }
 *
 * label は Selector / LocaleName の種別プルダウンに出る文字列。
 * 変えると公開面が変わるので現行の文字列を維持すること。
 */
export const EVENT_ENUMS: Record<string, { label: string; values: EnumValues }> = {
  TravelMethod:     { label: 'Travel Method',   values: reverse(TravelMethod) },
  TeleportCause:    { label: 'Teleport Cause',  values: reverse(TeleportationCause) },
  MobInteraction:   { label: 'Mob Interaction', values: reverse(MobInteractionType) },
  ItemUseMethod:    { label: 'Item Use Method', values: reverse(ItemInteractMethod) },
  ItemAcqMethod:    { label: 'Item Acq Method', values: reverse(ItemAcquisitionMethod) },
  EquipSlot:        { label: 'Equip Slot',      values: reverse(PlayerEquipmentSlot) },
  BlockBreakMethod: { label: 'Block Break',     values: BLOCK_BREAK_METHOD },
  BlockPlaceMethod: { label: 'Block Place',     values: reverse(BlockPlacementMethod) },
  DamageCause:      { label: 'Damage Cause',    values: reverse(DamageCause) },
  // OnItemUsed 用。既存の ItemUseMethod（= ItemInteractMethod, Use/Place の2値）とは別物で
  // こちらは 18 値（Eat / Attack / Throw ...）。名前が紛らわしいので kind 名を分けている。
  ItemUseAction:    { label: 'Item Use Action',  values: reverse(ItemUseMethod) },
  EntityType:       { label: 'Entity Type',      values: reverse(EntityTypeId) },
  biome:            { label: 'Biome',           values: BIOME_NAMES },
}

/**
 * Selector / LocaleName の種別プルダウン。
 * 先頭3つ（ブロック・アイテム・モブ）はカタログ由来でイベント enum ではない。
 * 末尾の DamageCause と biome は選択肢に出さない（現行の11項目を維持するため）。
 */
const CATALOG_KINDS = [
  { value: 'block', label: 'Block' },
  { value: 'item',  label: 'Item' },
  { value: 'mob',   label: 'Mob' },
]

/** 種別プルダウンに出すイベント enum の kind（順序が公開面になる） */
export const SELECTABLE_ENUM_KINDS = [
  'TravelMethod', 'TeleportCause', 'MobInteraction', 'ItemUseMethod',
  'ItemAcqMethod', 'EquipSlot', 'BlockBreakMethod', 'BlockPlaceMethod',
  // socket-be 2.8.1 の新イベント用（末尾に足す。既存の並びを動かさない）
  'DamageCause', 'ItemUseAction', 'EntityType',
] as const

export const ENUM_KINDS: Array<{ value: string; label: string }> = [
  ...CATALOG_KINDS,
  ...SELECTABLE_ENUM_KINDS.map(kind => ({ value: kind, label: EVENT_ENUMS[kind].label })),
]

/** イベント値（数値）を英語キー名に変換する。未知なら数値の文字列を返す */
export function toEnumString(kind: string, value: number): string {
  return EVENT_ENUMS[kind]?.values[value] ?? String(value)
}
