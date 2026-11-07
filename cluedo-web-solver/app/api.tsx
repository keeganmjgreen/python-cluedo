import { GameData, GameDataType, GameHistoryItemType } from "./models";

export async function getGameData(
  gameHistory: Array<GameHistoryItemType>,
  signal: AbortSignal,
): Promise<GameDataType> {
  const response = await fetch("/game-data/", {
    method: "POST",
    body: JSON.stringify(gameHistory),
    headers: { "Content-Type": "application/json" },
    signal,
  });
  if (!response.ok) {
    throw new Error(`Failed to get game data: HTTP ${response.status}`);
  }
  const gameData = GameData.parse(await response.json());
  return gameData;
}
