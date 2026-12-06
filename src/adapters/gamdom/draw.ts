import { gamdomSeedDigest } from "./seed.ts";

/** Consume one 16-bit word per draw. Fill the gap with the last remaining number. */
export async function gamdomDraw(serverSeed: string, clientSeed: string, nonce: number, poolSize: number, count: number, firstNumber: number): Promise<number[]> {
  const hex = await gamdomSeedDigest(serverSeed, clientSeed, nonce);
  const remaining = Array.from({ length: poolSize }, (_, index) => firstNumber + index);
  const positions: number[] = [];
  for (let offset = 0; offset < count * 4; offset += 4) {
    const word = Number.parseInt(hex.slice(offset, offset + 4), 16);
    const index = Math.floor(word * remaining.length / 65_536);
    positions.push(remaining[index]);
    remaining[index] = remaining[remaining.length - 1];
    remaining.pop();
  }
  return positions;
}
