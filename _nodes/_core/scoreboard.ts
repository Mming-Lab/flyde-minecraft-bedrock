import { defineQueryNode } from './_define.ts'

const COLOR = '#8F6D40'
const ICON = 'list-ol'

export const GetScoreboardObjectives = defineQueryNode({
  id: 'GetScoreboardObjectives',
  description: 'スコアボードの全目標一覧を取得する',
  icon: ICON,
  color: COLOR,
  outputs: { objectives: { description: 'Array of all scoreboard objectives' } },
  run: async ({ world }, _in, out) => {
    out.objectives.next(await world.scoreboard.getObjectives())
  },
})

export const GetScoreboardObjective = defineQueryNode({
  id: 'GetScoreboardObjective',
  description: '指定IDのスコアボード目標を取得する',
  icon: ICON,
  color: COLOR,
  inputs: { objective_id: { description: 'Scoreboard objective ID' } },
  outputs: { objective: { description: 'Scoreboard objective object' } },
  run: async ({ world }, inputs, out) => {
    out.objective.next(await world.scoreboard.getObjective(String(inputs.objective_id)))
  },
})

export const AddScoreboardObjective = defineQueryNode({
  id: 'AddScoreboardObjective',
  description: 'スコアボードに新しい目標を追加する',
  icon: ICON,
  color: COLOR,
  inputs: {
    objective_id: { description: 'Scoreboard objective ID' },
    display_name: { description: 'Display name (optional)' },
  },
  outputs: { objective: { description: 'The newly added objective' } },
  run: async ({ world }, inputs, out) => {
    out.objective.next(await world.scoreboard.addObjective(
      String(inputs.objective_id),
      inputs.display_name != null ? String(inputs.display_name) : undefined,
    ))
  },
})

export const RemoveScoreboardObjective = defineQueryNode({
  id: 'RemoveScoreboardObjective',
  description: '指定IDのスコアボード目標を削除する',
  icon: ICON,
  color: COLOR,
  inputs: { objective_id: { description: 'Scoreboard objective ID' } },
  outputs: { result: { description: 'true if removed successfully' } },
  run: async ({ world }, inputs, out) => {
    out.result.next(await world.scoreboard.removeObjective(String(inputs.objective_id)))
  },
})

export const GetScores = defineQueryNode({
  id: 'GetScores',
  description: '指定プレイヤーの全スコアを取得する',
  icon: ICON,
  color: COLOR,
  inputs: { player_name: { description: 'Player name' } },
  outputs: { scores: { description: 'Array of {name, score} entries' } },
  run: async ({ world }, inputs, out) => {
    out.scores.next(await world.scoreboard.getScores(String(inputs.player_name)))
  },
})

export const GetScore = defineQueryNode({
  id: 'GetScore',
  description: '指定プレイヤー・目標のスコアを取得する',
  icon: ICON,
  color: COLOR,
  inputs: {
    player_name:  { description: 'Player name' },
    objective_id: { description: 'Scoreboard objective ID' },
  },
  outputs: { score: { description: 'Score value for the specified player' } },
  run: async ({ world }, inputs, out) => {
    out.score.next(await world.scoreboard.getScore(
      String(inputs.player_name),
      String(inputs.objective_id),
    ))
  },
})

export const ScoreOperation = defineQueryNode({
  id: 'ScoreOperation',
  description: '指定プレイヤー・目標のスコアを加算・減算・設定する',
  icon: ICON,
  color: COLOR,
  inputs: {
    operation: {
      description: 'Operation type',
      defaultValue: 'add',
      editorType: 'select',
      editorTypeData: {
        options: [
          { label: 'Add',      value: 'add' },
          { label: 'Subtract', value: 'remove' },
          { label: 'Set',      value: 'set' },
        ],
      },
    },
    player_name:  { description: 'Player name' },
    objective_id: { description: 'Scoreboard objective ID' },
    value:        { description: 'Value to apply' },
  },
  outputs: { new_score: { description: 'Score value after the operation' } },
  run: async ({ world }, inputs, out) => {
    const p = String(inputs.player_name)
    const id = String(inputs.objective_id)
    const v = Number(inputs.value)
    const k = String(inputs.operation)
    if      (k === 'add')    out.new_score.next(await world.scoreboard.addScore(p, id, v))
    else if (k === 'remove') out.new_score.next(await world.scoreboard.removeScore(p, id, v))
    else if (k === 'set')    out.new_score.next(await world.scoreboard.setScore(p, id, v))
  },
})
