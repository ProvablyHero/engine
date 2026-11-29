import { floats } from "../../core/floats.ts";

export const SHUFFLE_DICE_V1 = {
  id: "shuffle-dice-v1",
  operator: "shuffle",
  game: "dice",
  algorithmVersion: "v1",
  status: "verified",
} as const;

export function shuffleDiceFromWord(word: number): { ticks: number; value: number } {
  if (!Number.isInteger(word) || word < 0 || word > 0xffffffff) throw new RangeError("Invalid uint32");
  const ticks = Math.floor(word * 10001 / 2 ** 32);
  return { ticks, value: ticks / 100 };
}

export async function shuffleDiceRoll(serverSeed: string, clientSeed: string, nonce: number): Promise<{ ticks: number; value: number }> {
  const [fraction] = await floats(serverSeed, clientSeed, nonce, 1);
  return shuffleDiceFromWord(fraction * 2 ** 32);
}
