import {
  ServerEvent,
  type EntitySpawnedSignal,
  type MobInteractedSignal,
  type MobKilledSignal,
  type TargetBlockHitSignal,
} from 'socket-be'
import { defineEventNode } from '../_define.ts'
import { toEnumString } from '../_enums.ts'

export const OnMobInteracted = defineEventNode<MobInteractedSignal>({
  id: 'OnMobInteracted',
  event: ServerEvent.MobInteracted,
  outputs: {
    mob:              { description: 'WorldMob object (interacted mob)' },
    player:           { description: 'WorldPlayer object → pass to player info node' },
    interaction_type: { description: 'Mob interaction type name' },
  },
  emit: (ev, o) => {
    o.mob.next(ev.mob)
    o.player.next(ev.rawPlayer)
    o.interaction_type.next(toEnumString('MobInteraction', ev.interactionType))
  },
})

export const OnTargetBlockHit = defineEventNode<TargetBlockHitSignal>({
  id: 'OnTargetBlockHit',
  event: ServerEvent.TargetBlockHit,
  outputs: {
    strength: { description: 'Redstone signal level (0–15)' },
    player:   { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    o.strength.next(ev.redstoneLevel)
    o.player.next(ev.rawPlayer)
  },
})

export const OnMobKilled = defineEventNode<MobKilledSignal>({
  id: 'OnMobKilled',
  description: 'プレイヤーがモブを倒したとき発火する',
  event: ServerEvent.MobKilled,
  outputs: {
    victim:      { description: 'WorldMob object (the mob that was killed)' },
    player:      { description: 'WorldPlayer object → pass to player info node' },
    weapon:      { description: '[nullable] Item stack used to kill. null if bare-handed' },
    kill_method: { description: 'Damage cause name (EntityAttack / Projectile etc.)' },
    is_monster:  { description: 'Whether the victim was a hostile mob (true/false)' },
    armor:       { description: 'Armor worn by the victim {head, torso, legs, feet, body}' },
  },
  emit: (ev, o) => {
    o.victim.next(ev.victim)
    o.player.next(ev.rawPlayer)
    o.weapon.next(ev.weapon ?? null)
    o.kill_method.next(toEnumString('DamageCause', ev.killMethodType))
    o.is_monster.next(ev.isMonster)
    o.armor.next(ev.armor)
  },
})

export const OnEntitySpawned = defineEventNode<EntitySpawnedSignal>({
  id: 'OnEntitySpawned',
  description: 'エンティティが出現したとき発火する',
  event: ServerEvent.EntitySpawned,
  outputs: {
    entity_type: { description: 'Entity type name (Chicken / Zombie etc.)' },
    spawn_type:  { description: 'Spawn type number (2 = summon command)' },
    player:      { description: 'WorldPlayer object → pass to player info node' },
  },
  emit: (ev, o) => {
    o.entity_type.next(toEnumString('EntityType', ev.mob.type))
    o.spawn_type.next(ev.spawnType)
    o.player.next(ev.rawPlayer)
  },
})
