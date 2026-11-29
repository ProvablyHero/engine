import { floats } from "../../core/floats.ts";

/** Shuffle's published mapping, replayed against disclosed rounds in provablyhero-data. */
export const SHUFFLE_PLINKO_V1 = {
  id: "shuffle-plinko-v1",
  operator: "shuffle",
  game: "plinko",
  algorithmVersion: "v1",
  status: "verified",
} as const;

export async function shufflePlinkoPath(serverSeed: string, clientSeed: string, nonce: number, rows: number): Promise<{ path: (0 | 1)[]; slot: number }> {
  if (!Number.isInteger(rows) || rows < 8 || rows > 16) throw new RangeError("Shuffle rows must be 8 to 16");
  const path = (await floats(serverSeed, clientSeed, nonce, rows)).map(value => Math.floor(value * 2) as 0 | 1);
  return { path, slot: path.reduce<number>((sum, direction) => sum + direction, 0) };
}
