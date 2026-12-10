import { defineCommandNode, defineQueryNode } from '../_define.ts'

const COLOR = '#8F6D40'

export const RunCommand = defineCommandNode({
  id: 'RunCommand',
  color: COLOR,
  inputs: {
    trigger: { description: 'Trigger (optional)', defaultValue: true },
    command: { description: 'Minecraft command to run (without /)' },
  },
  outputs: { done: { description: 'Emits true when command completes' } },
  run: async ({ world }, inputs, out) => {
    await world.runCommand(inputs.command as string)
    out.done.next(true)
  },
})

export const GetGameTime = defineQueryNode({
  id: 'GetGameTime',
  color: COLOR,
  inputs: {
    type: {
      description: 'Time type to retrieve',
      defaultValue: 'time',
      editorType: 'select',
      editorTypeData: {
        options: [
          { label: 'Time (0–24000)', value: 'time' },
          { label: 'Day count',      value: 'day' },
          { label: 'Tick count',     value: 'tick' },
        ],
      },
    },
  },
  outputs: { value: { description: 'Current game time in ticks' } },
  run: async ({ world }, inputs, out) => {
    const k = String(inputs.type)
    if      (k === 'time') out.value.next(await world.getTimeOfDay())
    else if (k === 'day')  out.value.next(await world.getDay())
    else if (k === 'tick') out.value.next(await world.getCurrentTick())
  },
})

export const IsDaytime = defineQueryNode({
  id: 'IsDaytime',
  color: COLOR,
  outputs: { is_day: { description: 'true if daytime, false if night' } },
  run: async ({ world }, _in, out) => {
    out.is_day.next((await world.getTimeOfDay()) < 12000)
  },
})

export const GetWeather = defineQueryNode({
  id: 'GetWeather',
  color: COLOR,
  outputs: { weather: { description: 'Current weather name (Clear / Rain / Thunder)' } },
  run: async ({ world }, _in, out) => {
    out.weather.next(await world.getWeather())
  },
})

export const FillBlocks = defineCommandNode({
  id: 'FillBlocks',
  color: COLOR,
  inputs: {
    from:     { description: 'Start position {x, y, z}' },
    to:       { description: 'End position {x, y, z}' },
    block_id: { description: 'Block ID (e.g. minecraft:stone)' },
  },
  outputs: {
    done:  { description: 'Emits true when fill completes' },
    count: { description: 'Number of blocks filled' },
  },
  run: async ({ world }, inputs, out) => {
    const n = await world.fillBlocks(
      inputs.from as { x: number; y: number; z: number },
      inputs.to   as { x: number; y: number; z: number },
      String(inputs.block_id),
    )
    out.count.next(n)
    out.done.next(true)
  },
})

export const GetTopSolidBlock = defineQueryNode({
  id: 'GetTopSolidBlock',
  color: COLOR,
  outputs: {
    position:   { description: 'Position {x,y,z} of the top solid block' },
    block_name: { description: 'Minecraft ID of the top solid block' },
  },
  run: async ({ world }, _in, out) => {
    const result = await world.getTopSolidBlock()
    out.position.next(result.location)
    out.block_name.next(result.blockName)
  },
})

export const WorldQuery = defineQueryNode({
  id: 'WorldQuery',
  color: COLOR,
  inputs: {
    type: {
      description: 'Type to query',
      defaultValue: 'mob',
      editorType: 'select',
      editorTypeData: {
        options: [
          { label: 'Entity', value: 'mob' },
          { label: 'Block',  value: 'block' },
          { label: 'Item',   value: 'item' },
        ],
      },
    },
  },
  outputs: { list: { description: 'Array of matching entity / block / item data' } },
  run: async ({ world }, inputs, out) => {
    out.list.next(await (world.queryData as any)(inputs.type))
  },
})

export const SetBlock = defineCommandNode({
  id: 'SetBlock',
  color: COLOR,
  inputs: {
    position: { description: 'Position to place the block {x, y, z}' },
    block_id: { description: 'Block ID (e.g. minecraft:stone)' },
    mode: {
      description: 'What to do with the existing block',
      defaultValue: 'replace',
      editorType: 'select',
      editorTypeData: {
        options: [
          { label: 'Replace', value: 'replace' },
          { label: 'Keep',    value: 'keep' },
          { label: 'Destroy', value: 'destroy' },
        ],
      },
    },
  },
  outputs: {
    done:     { description: 'Emits true when the block is placed' },
    position: { description: 'Position where the block was actually placed {x,y,z}' },
  },
  run: async ({ world }, inputs, out) => {
    const placed = await world.setBlock(
      inputs.position as { x: number; y: number; z: number },
      String(inputs.block_id),
      { mode: inputs.mode as any },
    )
    out.position.next(placed)
    out.done.next(true)
  },
})

export const SpawnEntity = defineCommandNode({
  id: 'SpawnEntity',
  color: COLOR,
  inputs: {
    entity_id: { description: 'Entity ID to spawn (e.g. minecraft:chicken)' },
    position:  { description: 'Spawn position {x,y,z} (default: player location)', defaultValue: null },
  },
  outputs: {
    done:      { description: 'Emits true when the spawn request completes' },
    spawned:   { description: 'Whether the entity was actually spawned (true/false)' },
    position:  { description: 'Position where the entity spawned {x,y,z}' },
    entity_id: { description: 'Namespaced ID of the spawned entity' },
  },
  run: async ({ world }, inputs, out) => {
    const position = inputs.position
    const result = await world.spawnEntity(
      String(inputs.entity_id),
      position != null ? (position as any) : undefined,
    )
    out.spawned.next(result.wasSpawned)
    out.position.next(result.spawnPos)
    out.entity_id.next(result.entityType)
    out.done.next(true)
  },
})

export const QueryEntities = defineQueryNode({
  id: 'QueryEntities',
  color: COLOR,
  inputs: {
    selector: { description: 'Target selector (e.g. @e[type=chicken]). Empty = all entities', defaultValue: '' },
  },
  outputs: {
    list:  { description: 'Array of matching entities {position, yRot, dimension, id, uniqueId}' },
    count: { description: 'Number of matching entities' },
  },
  run: async ({ world }, inputs, out) => {
    const selector = String(inputs.selector ?? '').trim()
    const list = await world.queryEntities(selector === '' ? undefined : selector)
    out.list.next(list)
    out.count.next(list.length)
  },
})

export const GetGameRule = defineQueryNode({
  id: 'GetGameRule',
  color: COLOR,
  inputs: {
    rule: { description: 'Game rule name (e.g. doDaylightCycle). Empty = get all rules' , defaultValue: '' },
  },
  outputs: {
    value: { description: '[nullable] Value of the rule, or all rules as an object when rule is empty' },
  },
  run: async ({ world }, inputs, out) => {
    const rule = String(inputs.rule ?? '').trim()
    out.value.next(rule === '' ? await world.getGameRules() : (await world.getGameRule(rule) ?? null))
  },
})
