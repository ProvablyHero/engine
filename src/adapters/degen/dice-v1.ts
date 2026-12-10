import { hmacSha512 } from "../../core/crypto.ts";

export const DEGEN_DICE_V1 = {
  id: "degen-dice-v1",
  operator: "degen",
  game: "dice",
  algorithmVersion: "v1",
  status: "verified",
} as const;

export async function degenDiceRoll(serverSeed: string, clientSeed: string, nonce: number) {
  const bytes = await hmacSha512(serverSeed, `${clientSeed}:${nonce}:DICE`);
  const word = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
  const ticks = Math.floor(word * 10_001 / 2 ** 32);
  return { ticks, value: ticks / 100 };
}
