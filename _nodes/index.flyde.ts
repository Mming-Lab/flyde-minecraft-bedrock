// このファイルは scripts/gen-index.js の生成物です。手で編集しないでください。
// ノードを追加したら `npm run gen:index` を実行してください。
//
// ロケールの切り替えは `npm run lang -- <locale>` で行います
// （scripts/set-lang.js が下の i18n の import 行を書き換えます）。

import { localizeNode } from './_factory.ts'
import { withDiagLog } from './diag.ts'
import base from './_i18n/en_US.json' with { type: 'json' }
import i18n from './_i18n/ja_JP.json' with { type: 'json' }
import * as conn from './_core/connection.ts'
import * as evPlayer from './_core/events/player.ts'
import * as evBlock from './_core/events/block.ts'
import * as evItem from './_core/events/item.ts'
import * as evMob from './_core/events/mob.ts'
import * as cmdGameplay from './_core/commands/gameplay.ts'
import * as cmdPlayer from './_core/commands/player.ts'
import * as info from './_core/utils/info.ts'
import * as selectors from './_core/utils/selectors.ts'
import * as converters from './_core/utils/converters.ts'
import * as math from './_core/utils/math.ts'
import * as assertUtil from './_core/utils/assert.ts'
import * as agents from './_core/agents.ts'
import * as scoreboard from './_core/scoreboard.ts'

const n = i18n as Record<string, any>
const b = base as Record<string, any>
const ln = (node: any, t: any, bt: any) => withDiagLog(localizeNode(node, t, bt))

// Connection
export const MinecraftConnect    = ln(conn.MinecraftConnect,    n.MinecraftConnect,    b.MinecraftConnect)
export const MinecraftDisconnect = ln(conn.MinecraftDisconnect, n.MinecraftDisconnect, b.MinecraftDisconnect)

// Player events
export const OnPlayerChat       = ln(evPlayer.OnPlayerChat,       n.OnPlayerChat,       b.OnPlayerChat)
export const OnPlayerJoin       = ln(evPlayer.OnPlayerJoin,       n.OnPlayerJoin,       b.OnPlayerJoin)
export const OnPlayerLeave      = ln(evPlayer.OnPlayerLeave,      n.OnPlayerLeave,      b.OnPlayerLeave)
export const OnPlayerTravelled  = ln(evPlayer.OnPlayerTravelled,  n.OnPlayerTravelled,  b.OnPlayerTravelled)
export const OnPlayerTeleported = ln(evPlayer.OnPlayerTeleported, n.OnPlayerTeleported, b.OnPlayerTeleported)
export const OnPlayerTitle      = ln(evPlayer.OnPlayerTitle,      n.OnPlayerTitle,      b.OnPlayerTitle)
export const OnPlayerMessage    = ln(evPlayer.OnPlayerMessage,    n.OnPlayerMessage,    b.OnPlayerMessage)
export const OnPlayerBounced    = ln(evPlayer.OnPlayerBounced,    n.OnPlayerBounced,    b.OnPlayerBounced)
export const OnPlayerTransform  = ln(evPlayer.OnPlayerTransform,  n.OnPlayerTransform,  b.OnPlayerTransform)
export const OnPlayerDied       = ln(evPlayer.OnPlayerDied,       n.OnPlayerDied,       b.OnPlayerDied)
export const OnEndOfDay         = ln(evPlayer.OnEndOfDay,         n.OnEndOfDay,         b.OnEndOfDay)

// Block events
export const OnBlockBroken = ln(evBlock.OnBlockBroken, n.OnBlockBroken, b.OnBlockBroken)
export const OnBlockPlaced = ln(evBlock.OnBlockPlaced, n.OnBlockPlaced, b.OnBlockPlaced)

// Item events
export const OnItemInteracted = ln(evItem.OnItemInteracted, n.OnItemInteracted, b.OnItemInteracted)
export const OnItemAcquired   = ln(evItem.OnItemAcquired,   n.OnItemAcquired,   b.OnItemAcquired)
export const OnItemCrafted    = ln(evItem.OnItemCrafted,    n.OnItemCrafted,    b.OnItemCrafted)
export const OnItemEquipped   = ln(evItem.OnItemEquipped,   n.OnItemEquipped,   b.OnItemEquipped)
export const OnItemSmelted    = ln(evItem.OnItemSmelted,    n.OnItemSmelted,    b.OnItemSmelted)
export const OnItemTraded     = ln(evItem.OnItemTraded,     n.OnItemTraded,     b.OnItemTraded)
export const OnItemUsed       = ln(evItem.OnItemUsed,       n.OnItemUsed,       b.OnItemUsed)
export const OnItemDropped    = ln(evItem.OnItemDropped,    n.OnItemDropped,    b.OnItemDropped)

// Mob events
export const OnMobInteracted  = ln(evMob.OnMobInteracted,  n.OnMobInteracted,  b.OnMobInteracted)
export const OnTargetBlockHit = ln(evMob.OnTargetBlockHit, n.OnTargetBlockHit, b.OnTargetBlockHit)
export const OnMobKilled      = ln(evMob.OnMobKilled,      n.OnMobKilled,      b.OnMobKilled)
export const OnEntitySpawned  = ln(evMob.OnEntitySpawned,  n.OnEntitySpawned,  b.OnEntitySpawned)

// Gameplay commands
export const RunCommand       = ln(cmdGameplay.RunCommand,       n.RunCommand,       b.RunCommand)
export const GetGameTime      = ln(cmdGameplay.GetGameTime,      n.GetGameTime,      b.GetGameTime)
export const IsDaytime        = ln(cmdGameplay.IsDaytime,        n.IsDaytime,        b.IsDaytime)
export const GetWeather       = ln(cmdGameplay.GetWeather,       n.GetWeather,       b.GetWeather)
export const FillBlocks       = ln(cmdGameplay.FillBlocks,       n.FillBlocks,       b.FillBlocks)
export const GetTopSolidBlock = ln(cmdGameplay.GetTopSolidBlock, n.GetTopSolidBlock, b.GetTopSolidBlock)
export const WorldQuery       = ln(cmdGameplay.WorldQuery,       n.WorldQuery,       b.WorldQuery)
export const SetBlock         = ln(cmdGameplay.SetBlock,         n.SetBlock,         b.SetBlock)
export const SpawnEntity      = ln(cmdGameplay.SpawnEntity,      n.SpawnEntity,      b.SpawnEntity)
export const QueryEntities    = ln(cmdGameplay.QueryEntities,    n.QueryEntities,    b.QueryEntities)
export const GetGameRule      = ln(cmdGameplay.GetGameRule,      n.GetGameRule,      b.GetGameRule)

// Player commands
export const GetPlayerLocation    = ln(cmdPlayer.GetPlayerLocation,    n.GetPlayerLocation,    b.GetPlayerLocation)
export const GetPlayerOrientation = ln(cmdPlayer.GetPlayerOrientation, n.GetPlayerOrientation, b.GetPlayerOrientation)
export const GetPlayerTags        = ln(cmdPlayer.GetPlayerTags,        n.GetPlayerTags,        b.GetPlayerTags)
export const PlayerHasTag         = ln(cmdPlayer.PlayerHasTag,         n.PlayerHasTag,         b.PlayerHasTag)
export const GetPlayerLevel       = ln(cmdPlayer.GetPlayerLevel,       n.GetPlayerLevel,       b.GetPlayerLevel)
export const GetGameMode          = ln(cmdPlayer.GetGameMode,          n.GetGameMode,          b.GetGameMode)
export const GetPlayerAbilities   = ln(cmdPlayer.GetPlayerAbilities,   n.GetPlayerAbilities,   b.GetPlayerAbilities)
export const GetPlayers           = ln(cmdPlayer.GetPlayers,           n.GetPlayers,           b.GetPlayers)
export const GetLocalPlayer       = ln(cmdPlayer.GetLocalPlayer,       n.GetLocalPlayer,       b.GetLocalPlayer)
export const GetPlayerExperience  = ln(cmdPlayer.GetPlayerExperience,  n.GetPlayerExperience,  b.GetPlayerExperience)
export const SendMessage          = ln(cmdPlayer.SendMessage,          n.SendMessage,          b.SendMessage)
export const ShowTitle            = ln(cmdPlayer.ShowTitle,            n.ShowTitle,            b.ShowTitle)
export const ShowActionBar        = ln(cmdPlayer.ShowActionBar,        n.ShowActionBar,        b.ShowActionBar)
export const ClearTitle           = ln(cmdPlayer.ClearTitle,           n.ClearTitle,           b.ClearTitle)
export const GiveItem             = ln(cmdPlayer.GiveItem,             n.GiveItem,             b.GiveItem)
export const SetGameMode          = ln(cmdPlayer.SetGameMode,          n.SetGameMode,          b.SetGameMode)
export const AddPlayerLevel       = ln(cmdPlayer.AddPlayerLevel,       n.AddPlayerLevel,       b.AddPlayerLevel)
export const PlayerMatches        = ln(cmdPlayer.PlayerMatches,        n.PlayerMatches,        b.PlayerMatches)

// Info
export const GetFromEntity              = ln(info.GetFromEntity,              n.GetFromEntity,              b.GetFromEntity)
export const GetFromPlayerSnapshot      = ln(info.GetFromPlayerSnapshot,      n.GetFromPlayerSnapshot,      b.GetFromPlayerSnapshot)
export const GetFromItemType            = ln(info.GetFromItemType,            n.GetFromItemType,            b.GetFromItemType)
export const GetFromItemStack           = ln(info.GetFromItemStack,           n.GetFromItemStack,           b.GetFromItemStack)
export const GetFromBlockType           = ln(info.GetFromBlockType,           n.GetFromBlockType,           b.GetFromBlockType)
export const GetFromScoreboardObjective = ln(info.GetFromScoreboardObjective, n.GetFromScoreboardObjective, b.GetFromScoreboardObjective)
export const GetFromMob                 = ln(info.GetFromMob,                 n.GetFromMob,                 b.GetFromMob)
export const GetFromVillager            = ln(info.GetFromVillager,            n.GetFromVillager,            b.GetFromVillager)

// Selectors
export const Selector = ln(selectors.Selector, n.Selector, b.Selector)

// Converters
export const LocaleName = ln(converters.LocaleName, n.ToJa, b.ToJa)

// Math
export const Vector3Op        = ln(math.Vector3Op,        n.Vector3Op,        b.Vector3Op)
export const Vector3Distance  = ln(math.Vector3Distance,  n.Vector3Distance,  b.Vector3Distance)
export const Vector3ToString  = ln(math.Vector3ToString,  n.Vector3ToString,  b.Vector3ToString)
export const Vector3Split     = ln(math.Vector3Split,     n.Vector3Split,     b.Vector3Split)
export const ClampNumber      = ln(math.ClampNumber,      n.ClampNumber,      b.ClampNumber)
export const AABBCreate       = ln(math.AABBCreate,       n.AABBCreate,       b.AABBCreate)
export const AABBIsInside     = ln(math.AABBIsInside,     n.AABBIsInside,     b.AABBIsInside)
export const Vector3Lerp      = ln(math.Vector3Lerp,      n.Vector3Lerp,      b.Vector3Lerp)
export const Vector3Normalize = ln(math.Vector3Normalize, n.Vector3Normalize, b.Vector3Normalize)
export const Vector3Dot       = ln(math.Vector3Dot,       n.Vector3Dot,       b.Vector3Dot)
export const AABBTranslate    = ln(math.AABBTranslate,    n.AABBTranslate,    b.AABBTranslate)
export const AABBIntersects   = ln(math.AABBIntersects,   n.AABBIntersects,   b.AABBIntersects)

// Test utilities
export const Assert = ln(assertUtil.Assert, n.Assert, b.Assert)

// Agents
export const GetAgentLocation = ln(agents.GetAgentLocation, n.GetAgentLocation, b.GetAgentLocation)
export const AgentMove        = ln(agents.AgentMove,        n.AgentMove,        b.AgentMove)
export const AgentTurn        = ln(agents.AgentTurn,        n.AgentTurn,        b.AgentTurn)
export const AgentTeleport    = ln(agents.AgentTeleport,    n.AgentTeleport,    b.AgentTeleport)
export const AgentAction      = ln(agents.AgentAction,      n.AgentAction,      b.AgentAction)
export const AgentPlaceBlock  = ln(agents.AgentPlaceBlock,  n.AgentPlaceBlock,  b.AgentPlaceBlock)
export const AgentDropItem    = ln(agents.AgentDropItem,    n.AgentDropItem,    b.AgentDropItem)
export const AgentMoveItem    = ln(agents.AgentMoveItem,    n.AgentMoveItem,    b.AgentMoveItem)
export const AgentSetItem     = ln(agents.AgentSetItem,     n.AgentSetItem,     b.AgentSetItem)
export const AgentCollect     = ln(agents.AgentCollect,     n.AgentCollect,     b.AgentCollect)
export const AgentDetect      = ln(agents.AgentDetect,      n.AgentDetect,      b.AgentDetect)

// Scoreboard
export const GetScoreboardObjectives   = ln(scoreboard.GetScoreboardObjectives,   n.GetScoreboardObjectives,   b.GetScoreboardObjectives)
export const GetScoreboardObjective    = ln(scoreboard.GetScoreboardObjective,    n.GetScoreboardObjective,    b.GetScoreboardObjective)
export const AddScoreboardObjective    = ln(scoreboard.AddScoreboardObjective,    n.AddScoreboardObjective,    b.AddScoreboardObjective)
export const RemoveScoreboardObjective = ln(scoreboard.RemoveScoreboardObjective, n.RemoveScoreboardObjective, b.RemoveScoreboardObjective)
export const GetScores                 = ln(scoreboard.GetScores,                 n.GetScores,                 b.GetScores)
export const GetScore                  = ln(scoreboard.GetScore,                  n.GetScore,                  b.GetScore)
export const ScoreOperation            = ln(scoreboard.ScoreOperation,            n.ScoreOperation,            b.ScoreOperation)
