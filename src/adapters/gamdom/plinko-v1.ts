import { hmacSha512, toHex } from "../../core/crypto.ts";
import { assertSeed } from "../../core/input.ts";

export const GAMDOM_PLINKO_V1 = {
  id: "gamdom-plinko-v1", operator: "gamdom", game: "plinko", algorithmVersion: "v1", status: "verified",
} as const;

// Integer bucket weights from the captured Gamdom Plinko client.
const BUCKET_WEIGHTS: Readonly<Record<number, readonly number[]>> = {
  8: [3906, 31250, 109375, 218750, 273438, 218750, 109375, 31250, 3906],
  9: [1953, 17578, 70313, 164062, 246094, 246094, 164062, 70313, 17578, 1953],
  10: [977, 9766, 43945, 117187, 205078, 246094, 205078, 117187, 43945, 9766, 977],
  11: [488, 5371, 26855, 80567, 161133, 225586, 225586, 161133, 80567, 26855, 5371, 488],
  12: [244, 2930, 16113, 53711, 120850, 193359, 225586, 193359, 120850, 53711, 16113, 2930, 244],
  13: [122, 1587, 9521, 34913, 87280, 157104, 209473, 209473, 157104, 87280, 34913, 9521, 1587, 122],
  14: [61, 854, 5554, 22217, 61096, 122192, 183289, 209474, 183289, 122192, 61096, 22217, 5554, 854, 61],
  15: [31, 458, 3204, 13886, 41656, 91644, 152740, 196381, 196381, 152740, 91644, 41656, 13886, 3204, 458, 31],
  16: [15, 244, 1831, 8545, 27771, 66650, 122192, 174561, 196382, 174561, 122192, 66650, 27771, 8545, 1831, 244, 15],
};

/** Replay the landing slot, starting from the leftmost slot at zero. */
export async function gamdomPlinkoSlot(serverSeed: string, clientSeed: string, nonce: number, rows: number): Promise<number> {
  if (!/^[0-9a-f]{64}$/i.test(serverSeed)) throw new TypeError("Expected a revealed Gamdom server seed");
  assertSeed(clientSeed);
  if (!Number.isSafeInteger(nonce) || nonce < 0 || !Number.isInteger(rows) || rows < 8 || rows > 16) {
    throw new RangeError("Invalid Gamdom Plinko nonce or rows");
  }

  const hex = toHex(await hmacSha512(serverSeed, `${clientSeed}-${nonce}`));
  for (let offset = 0; offset + 10 <= hex.length; offset += 10) {
    const word = Number.parseInt(hex.slice(offset, offset + 10), 16);
    if (word >= 1_000_000_000_000) continue;
    let ticket = word % 1_000_000;
    for (const [slot, weight] of BUCKET_WEIGHTS[rows].entries()) {
      if (ticket < weight) return slot;
      ticket -= weight;
    }
  }

  throw new Error("Gamdom Plinko digest has no usable ticket");
}
