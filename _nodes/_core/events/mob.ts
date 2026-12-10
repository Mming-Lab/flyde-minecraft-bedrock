import {
  ServerEvent,
  type MobInteractedSignal,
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
