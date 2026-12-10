import { defineQueryNode } from '../_define.ts'

const COLOR = '#0078D7'

export const GetPlayerLocation = defineQueryNode({
  id: 'GetPlayerLocation',
  color: COLOR,
  outputs: {
    position:  { description: 'Player position {x,y,z}' },
    direction: { description: 'Look direction vector {x,y,z}' },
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
