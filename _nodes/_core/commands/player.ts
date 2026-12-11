import { defineCommandNode, defineQueryNode } from '../_define.ts'

const COLOR = '#0078D7'

export const GetPlayerLocation = defineQueryNode({
  id: 'GetPlayerLocation',
  color: COLOR,
  outputs: {
    position:  { description: 'Player position {x,y,z}' },
    // socket-be の query() は yaw しか返さないため、ベクトルではなく角度。
    // GetPlayerOrientation の angle と同じ値になる。
    direction: { description: 'Player yaw angle (degrees). Same value as GetPlayerOrientation' },
  },
  run: async ({ player }, _in, out) => {
    const result = await player.query()
    out.position.next(result.position)
    out.direction.next(result.yRot)
  },
})

export const GetPlayerOrientation = defineQueryNode({
  id: 'GetPlayerOrientation',
  color: COLOR,
  outputs: { angle: { description: 'Player yaw angle (degrees)' } },
  run: async ({ player }, _in, out) => {
    const result = await player.query()
    out.angle.next(result.yRot)
  },
})

export const GetPlayerTags = defineQueryNode({
  id: 'GetPlayerTags',
  color: COLOR,
  outputs: { tags: { description: 'Array of tag strings attached to the player' } },
  run: async ({ world, player }, _in, out) => {
    // socket-be の getTags() はタグが0個のとき match() が null を返し TypeError になるため直接実装する
    const res = await world.runCommand(`tag "${player.name}" list`)
    const matches = res.statusMessage.match(/§a.*?§r/g) ?? []
    out.tags.next(matches.map((s: string) => s.replace(/§a|§r/g, '')))
  },
})

export const PlayerHasTag = defineQueryNode({
  id: 'PlayerHasTag',
  color: COLOR,
  inputs: { tag: { description: 'Tag name to check' } },
  outputs: { result: { description: 'true if the player has the tag' } },
  run: async ({ player }, inputs, out) => {
    try {
      out.result.next(await player.hasTag(String(inputs.tag)))
    } catch (e) {
      // socket-be の getTags() はタグ0件のとき match() が null を返し TypeError になる
      if (e instanceof TypeError) out.result.next(false)
      else throw e
    }
  },
})

export const GetPlayerLevel = defineQueryNode({
  id: 'GetPlayerLevel',
  color: COLOR,
  outputs: { level: { description: 'Player XP level' } },
  run: async ({ player }, _in, out) => {
    out.level.next(await player.getLevel())
  },
})

export const GetGameMode = defineQueryNode({
  id: 'GetGameMode',
  color: COLOR,
  outputs: { game_mode: { description: 'Game mode name (Survival / Creative / Adventure / Spectator)' } },
  run: async ({ player }, _in, out) => {
    out.game_mode.next(await player.getGameMode())
  },
})

export const GetPlayerAbilities = defineQueryNode({
  id: 'GetPlayerAbilities',
  color: COLOR,
  outputs: { abilities: { description: 'Player abilities object' } },
  run: async ({ player }, _in, out) => {
    out.abilities.next(await player.getAbilities())
  },
})

export const GetPlayers = defineQueryNode({
  id: 'GetPlayers',
  color: COLOR,
  outputs: { players: { description: 'Array of player name strings' } },
  run: async ({ world }, _in, out) => {
    const list = await world.getPlayers()
    out.players.next(list.map((p: any) => p.rawName ?? p.name))
  },
})

export const GetLocalPlayer = defineQueryNode({
  id: 'GetLocalPlayer',
  color: COLOR,
  outputs: { player: { description: 'WorldPlayer snapshot of the local player' } },
  run: async ({ world }, _in, out) => {
    const localPlayer = await world.getLocalPlayer()
    const snapshot = await localPlayer.query()
    out.player.next({ ...snapshot, name: localPlayer.rawName })
  },
})

export const GetPlayerExperience = defineQueryNode({
  id: 'GetPlayerExperience',
  color: COLOR,
  outputs: {
    level:    { description: 'Player XP level' },
    progress: { description: 'Progress into the current level (0.0–1.0)' },
  },
  run: async ({ player }, _in, out) => {
    const xp = await player.getExperience()
    out.level.next(xp.level)
    out.progress.next(xp.amount)
  },
})

export const SendMessage = defineCommandNode({
  id: 'SendMessage',
  color: COLOR,
  inputs: {
    message: { description: 'Message to show in chat' },
    target:  { description: 'Player name or selector (empty = everyone)', defaultValue: '' },
  },
  run: async ({ world }, inputs, out) => {
    const target = String(inputs.target ?? '').trim()
    await world.sendMessage(String(inputs.message), target === '' ? undefined : target)
    out.done.next(true)
  },
})

export const ShowTitle = defineCommandNode({
  id: 'ShowTitle',
  color: COLOR,
  inputs: {
    title:    { description: 'Big text shown in the center of the screen' },
    subtitle: { description: 'Smaller text under the title (optional)', defaultValue: '' },
    fade_in:  { description: 'Fade-in time in ticks', defaultValue: 10 },
    stay:     { description: 'How long the title stays, in ticks', defaultValue: 70 },
    fade_out: { description: 'Fade-out time in ticks', defaultValue: 20 },
  },
  run: async ({ player }, inputs, out) => {
    const subtitle = String(inputs.subtitle ?? '')
    await player.onScreenDisplay.setTitle(String(inputs.title), {
      ...(subtitle !== '' ? { subtitle } : {}),
      times: {
        fadeIn:  Number(inputs.fade_in),
        stay:    Number(inputs.stay),
        fadeOut: Number(inputs.fade_out),
      },
    })
    out.done.next(true)
  },
})

export const ShowActionBar = defineCommandNode({
  id: 'ShowActionBar',
  color: COLOR,
  inputs: { text: { description: 'Text shown above the hotbar' } },
  run: async ({ player }, inputs, out) => {
    await player.onScreenDisplay.setActionBar(String(inputs.text))
    out.done.next(true)
  },
})

export const ClearTitle = defineCommandNode({
  id: 'ClearTitle',
  color: COLOR,
  run: async ({ player }, _in, out) => {
    await player.onScreenDisplay.clearTitle()
    out.done.next(true)
  },
})

export const GiveItem = defineCommandNode({
  id: 'GiveItem',
  color: COLOR,
  inputs: {
    item_id: { description: 'Item ID to give (e.g. minecraft:diamond)' },
    amount:  { description: 'How many to give', defaultValue: 1 },
    data:    { description: 'Aux / data value', defaultValue: 0 },
  },
  run: async ({ player }, inputs, out) => {
    await player.giveItem(String(inputs.item_id), Number(inputs.amount), { data: Number(inputs.data) })
    out.done.next(true)
  },
})

export const SetGameMode = defineCommandNode({
  id: 'SetGameMode',
  color: COLOR,
  inputs: {
    mode: {
      description: 'Game mode to switch to',
      defaultValue: 'Survival',
      editorType: 'select',
      editorTypeData: {
        options: [
          { label: 'Survival',  value: 'Survival' },
          { label: 'Creative',  value: 'Creative' },
          { label: 'Adventure', value: 'Adventure' },
          { label: 'Spectator', value: 'Spectator' },
        ],
      },
    },
  },
  run: async ({ player }, inputs, out) => {
    await player.setGameMode(inputs.mode as any)
    out.done.next(true)
  },
})

export const AddPlayerLevel = defineCommandNode({
  id: 'AddPlayerLevel',
  color: COLOR,
  inputs: { level: { description: 'Levels to add (negative to remove)', defaultValue: 1 } },
  run: async ({ player }, inputs, out) => {
    await player.addLevel(Number(inputs.level))
    out.done.next(true)
  },
})

export const PlayerMatches = defineQueryNode({
  id: 'PlayerMatches',
  color: COLOR,
  inputs: {
    selector: { description: 'Selector conditions as JSON (e.g. {"gameMode":"Creative"})', defaultValue: '{}' },
  },
  outputs: { result: { description: 'true if the player matches the conditions' } },
  run: async ({ player }, inputs, out) => {
    const raw = inputs.selector
    const options = typeof raw === 'string' ? JSON.parse(raw || '{}') : (raw ?? {})
    out.result.next(await player.matches(options))
  },
})
