import { defineAgentNode, DIRECTION_OPTIONS, TURN_OPTIONS } from './_define.ts'

/** 方向の select 入力を作る（説明文と既定値だけノードごとに変える） */
const direction = (description: string) => ({
  description,
  defaultValue: 'forward',
  editorType: 'select',
  editorTypeData: { options: DIRECTION_OPTIONS },
})

const slot = (description = 'Inventory slot (1–27)') => ({ description, defaultValue: 1 })

export const GetAgentLocation = defineAgentNode({
  id: 'GetAgentLocation',
  description: 'エージェントの現在座標を取得する',
  outputs: { position: { description: 'Agent position {x,y,z}' } },
  run: async (agent, _in, out) => {
    out.position.next(await agent.getLocation())
  },
})

export const AgentMove = defineAgentNode({
  id: 'AgentMove',
  description: 'エージェントを指定方向に1ブロック移動させる',
  inputs: { direction: direction('Direction to move') },
  run: async (agent, inputs, out) => {
    await agent.move(inputs.direction as any)
    out.done.next(true)
  },
})

export const AgentTurn = defineAgentNode({
  id: 'AgentTurn',
  description: 'エージェントを左右に90度回転させる',
  inputs: {
    direction: {
      description: 'Turn direction (left or right)',
      defaultValue: 'left',
      editorType: 'select',
      editorTypeData: { options: TURN_OPTIONS },
    },
  },
  run: async (agent, inputs, out) => {
    await agent.turn(inputs.direction as any)
    out.done.next(true)
  },
})

export const AgentTeleport = defineAgentNode({
  id: 'AgentTeleport',
  description: 'エージェントを指定座標（省略時はプレイヤー位置）にテレポートさせる',
  inputs: {
    trigger:  { description: 'Trigger' },
    position: { description: 'Target position {x,y,z} (default: player location)', defaultValue: null },
  },
  run: async (agent, inputs, out) => {
    const position = inputs.position
    await agent.teleport(position != null ? (position as any) : undefined)
    out.done.next(true)
  },
})

// attack / destroyBlock / till / dropAllItems は全て (direction → done) なので1ノードにまとめる
export const AgentAction = defineAgentNode({
  id: 'AgentAction',
  description: 'エージェントに攻撃・破壊・耕す・全捨てを実行させる',
  inputs: {
    action: {
      description: 'Action to perform',
      defaultValue: 'attack',
      editorType: 'select',
      editorTypeData: {
        options: [
          { label: 'Attack',         value: 'attack' },
          { label: 'Destroy Block',  value: 'destroyBlock' },
          { label: 'Till',           value: 'till' },
          { label: 'Drop All Items', value: 'dropAllItems' },
        ],
      },
    },
    direction: direction('Direction'),
  },
  run: async (agent, inputs, out) => {
    const dir = inputs.direction as any
    switch (String(inputs.action)) {
      case 'attack':       await agent.attack(dir);       break
      case 'destroyBlock': await agent.destroyBlock(dir); break
      case 'till':         await agent.till(dir);         break
      case 'dropAllItems': await agent.dropAllItems(dir); break
    }
    out.done.next(true)
  },
})

export const AgentPlaceBlock = defineAgentNode({
  id: 'AgentPlaceBlock',
  description: 'エージェントが指定スロットのブロックを指定方向に設置する',
  inputs: {
    direction: direction('Direction to place block'),
    slot: slot(),
  },
  run: async (agent, inputs, out) => {
    await agent.placeBlock(inputs.direction as any, Number(inputs.slot))
    out.done.next(true)
  },
})

export const AgentDropItem = defineAgentNode({
  id: 'AgentDropItem',
  description: 'エージェントが指定スロットのアイテムを指定方向に投棄する',
  inputs: {
    direction: direction('Direction to drop item'),
    slot:   slot(),
    amount: { description: 'Number of items to drop', defaultValue: 1 },
  },
  run: async (agent, inputs, out) => {
    await agent.dropItem(inputs.direction as any, Number(inputs.slot), Number(inputs.amount))
    out.done.next(true)
  },
})

export const AgentMoveItem = defineAgentNode({
  id: 'AgentMoveItem',
  description: 'エージェントのインベントリ内でアイテムをスロット間移動する',
  inputs: {
    from_slot: { description: 'Source slot (1–27)', defaultValue: 1 },
    to_slot:   { description: 'Destination slot (1–27)', defaultValue: 2 },
    amount:    { description: 'Number of items to move', defaultValue: 1 },
  },
  run: async (agent, inputs, out) => {
    await agent.moveItem(Number(inputs.from_slot), Number(inputs.to_slot), Number(inputs.amount))
    out.done.next(true)
  },
})

export const AgentSetItem = defineAgentNode({
  id: 'AgentSetItem',
  description: 'エージェントの指定スロットにアイテムをセットする',
  inputs: {
    slot:    slot(),
    item_id: { description: 'Item ID (e.g. minecraft:diamond)' },
    amount:  { description: 'Item count', defaultValue: 1 },
    data:    { description: 'Aux / data value', defaultValue: 0 },
  },
  run: async (agent, inputs, out) => {
    await agent.setItem(
      Number(inputs.slot),
      String(inputs.item_id),
      Number(inputs.amount),
      Number(inputs.data),
    )
    out.done.next(true)
  },
})

export const AgentCollect = defineAgentNode({
  id: 'AgentCollect',
  description: 'エージェント周囲の指定アイテムを収集する',
  inputs: { item_id: { description: 'Item ID to collect (e.g. minecraft:diamond)' } },
  run: async (agent, inputs, out) => {
    await agent.collect(String(inputs.item_id))
    out.done.next(true)
  },
})

export const AgentDetect = defineAgentNode({
  id: 'AgentDetect',
  description: '指定方向にブロックまたはレッドストーン信号があるか検知する',
  inputs: {
    type: {
      description: 'Detection type',
      defaultValue: 'block',
      editorType: 'select',
      editorTypeData: {
        options: [
          { label: 'Block',    value: 'block' },
          { label: 'Redstone', value: 'redstone' },
        ],
      },
    },
    direction: direction('Direction to detect'),
  },
  outputs: {
    detected: { description: 'true if something detected in that direction' },
  },
  // upstream の socket-be では agent.detect() がデータを返さないため、
  // コマンドを直接撃って応答を見ている（設計書 §7-2 の既知の不具合）
  run: async (_agent, inputs, out, world) => {
    const cmd = String(inputs.type) === 'redstone'
      ? `agent detectredstone ${inputs.direction}`
      : `agent detect ${inputs.direction}`
    const res = await world.runCommand(cmd) as any
    out.detected.next(!!(res.detected ?? res.statusCode === 0))
  },
})
