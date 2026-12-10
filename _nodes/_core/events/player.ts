import {
  ServerEvent,
  type PlayerBouncedSignal,
  type EndOfDaySignal,
  type PlayerChatSignal,
  type PlayerDiedSignal,
  type PlayerJoinSignal,
  type PlayerLeaveSignal,
  type PlayerMessageSignal,
  type PlayerTeleportedSignal,
  type PlayerTitleSignal,
  type PlayerTransformSignal,
  type PlayerTravelledSignal,
} from 'socket-be'
import { defineEventNode } from '../_define.ts'
import { toEnumString } from '../_enums.ts'

export const OnPlayerChat = defineEventNode<PlayerChatSignal>({
  id: 'OnPlayerChat',
  description: 'プレイヤーがチャットを送信したとき発火する',
  event: ServerEvent.PlayerChat,
  actor: 'sender',
  outputs: {
    sender:  { description: 'Player name who sent the chat' },
    message: { description: 'Chat message content' },
  },
  emit: (ev, o) => {
    o.sender.next(ev.sender.name)
    o.message.next(ev.message)
  },
})

export const OnPlayerJoin = defineEventNode<PlayerJoinSignal>({
  id: 'OnPlayerJoin',
  description: 'プレイヤーがワールドに参加したとき発火する',
  event: ServerEvent.PlayerJoin,
  outputs: {
    player_name: { description: 'Name of the player who joined' },
  },
  emit: (ev, o) => {
    o.player_name.next(ev.player.name)
  },
})

export const OnPlayerLeave = defineEventNode<PlayerLeaveSignal>({
  id: 'OnPlayerLeave',
  description: 'プレイヤーがワールドを退出したとき発火する',
  event: ServerEvent.PlayerLeave,
  outputs: {
    player_name: { description: 'Name of the player who left' },
  },
  emit: (ev, o) => {
    o.player_name.next(ev.player.name)
  },
})

export const OnPlayerTravelled = defineEventNode<PlayerTravelledSignal>({
  id: 'OnPlayerTravelled',
  description: 'プレイヤーが移動したとき発火する',
  event: ServerEvent.PlayerTravelled,
  outputs: {
    distance:      { description: 'Distance travelled (meters)' },
    player:        { description: 'WorldPlayer object → pass to player info node' },
    underwater:    { description: 'Whether travelling underwater (true/false)' },
    biome:         { description: 'Current biome name' },
    travel_method: { description: 'Travel method name' },
  },
  emit: (ev, o) => {
    o.distance.next(ev.metersTravelled)
    o.player.next(ev.rawPlayer)
    o.underwater.next(ev.isUnderwater)
    o.biome.next(toEnumString('biome', ev.newBiome))
    o.travel_method.next(toEnumString('TravelMethod', ev.travelMethod))
  },
})

export const OnPlayerTeleported = defineEventNode<PlayerTeleportedSignal>({
  id: 'OnPlayerTeleported',
  description: 'プレイヤーがテレポートしたとき発火する',
  event: ServerEvent.PlayerTeleported,
  outputs: {
    player:         { description: 'WorldPlayer object → pass to player info node' },
    teleport_cause: { description: 'Teleportation cause name' },
    distance:       { description: 'Teleportation distance (meters)' },
  },
  emit: (ev, o) => {
    o.player.next(ev.rawPlayer)
    o.teleport_cause.next(toEnumString('TeleportCause', ev.cause))
    o.distance.next(ev.metersTravelled)
  },
})

export const OnPlayerTitle = defineEventNode<PlayerTitleSignal>({
  id: 'OnPlayerTitle',
  description: 'プレイヤーがタイトルメッセージを送信したとき発火する',
  event: ServerEvent.PlayerTitle,
  actor: 'sender',
  outputs: {
    sender:    { description: 'Player name who sent the title' },
    message:   { description: 'Title message content' },
    recipient: { description: 'Player name who received the title' },
  },
  emit: (ev, o) => {
    o.sender.next(ev.sender.name)
    o.message.next(ev.message)
    o.recipient.next(ev.receiver.name)
  },
})

export const OnPlayerMessage = defineEventNode<PlayerMessageSignal>({
  id: 'OnPlayerMessage',
  description: 'プレイヤーがメッセージを送信したとき発火する',
  event: ServerEvent.PlayerMessage,
  actor: 'sender',
  outputs: {
    sender:    { description: 'Player name who sent the message' },
    message:   { description: 'Message content' },
    type:      { description: 'Message type (chat / tell etc.)' },
    recipient: { description: '[nullable] Recipient name. null for non-tell messages' },
  },
  emit: (ev, o) => {
    o.sender.next(ev.sender.name)
    o.message.next(ev.message)
    o.type.next(ev.type)
    o.recipient.next(ev.receiver?.name ?? null)
  },
})

export const OnPlayerBounced = defineEventNode<PlayerBouncedSignal>({
  id: 'OnPlayerBounced',
  description: 'プレイヤーがスライムブロックなどでバウンスしたとき発火する',
  event: ServerEvent.PlayerBounced,
  outputs: {
    height: { description: 'Bounce height (blocks)' },
    block:  { description: 'BlockType object (block bounced on) → pass to block info node' },
    player: { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    o.height.next(ev.bounceHeight)
    o.block.next(ev.blockType)
    o.player.next(ev.rawPlayer)
  },
})

export const OnPlayerTransform = defineEventNode<PlayerTransformSignal>({
  id: 'OnPlayerTransform',
  description: 'プレイヤーの座標・向きが変化したとき発火する',
  event: ServerEvent.PlayerTransform,
  outputs: {
    position:  { description: 'Player position {x,y,z} (fires every tick while moving)' },
    direction: { description: 'Player yaw rotation' },
    player:    { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    o.position.next(ev.rawPlayer.position)
    o.direction.next(ev.rawPlayer.yRot)
    o.player.next(ev.rawPlayer)
  },
})

export const OnPlayerDied = defineEventNode<PlayerDiedSignal>({
  id: 'OnPlayerDied',
  description: 'プレイヤーが死亡したとき発火する',
  event: ServerEvent.PlayerDied,
  outputs: {
    cause:   { description: 'Damage cause name (Fall / Lava / EntityAttack etc.)' },
    in_raid: { description: 'Whether the player died during a raid (true/false)' },
    killer:  { description: '[nullable] Killer object. null if not killed by an entity' },
    player:  { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    o.cause.next(toEnumString('DamageCause', ev.cause))
    o.in_raid.next(ev.inRaid)
    o.killer.next(ev.killer ?? null)
    o.player.next(ev.rawPlayer)
  },
})

export const OnEndOfDay = defineEventNode<EndOfDaySignal>({
  id: 'OnEndOfDay',
  description: 'ゲーム内の1日が終わったとき発火する',
  event: ServerEvent.EndOfDay,
  outputs: {
    player: { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    o.player.next(ev.rawPlayer)
  },
})
