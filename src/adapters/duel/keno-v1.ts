import { assertSeed } from "../../core/input.ts";
import { KENO_LIMITS } from "../../games/keno/index.ts";
import { duelSeedBytes } from "./seed.ts";

export const DUEL_KENO_V1 = {
  id: "duel-keno-v1", operator: "duel", game: "keno", algorithmVersion: "v1", status: "verified",
} as const;

export async function duelKenoDraw(serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  if (!Number.isSafeInteger(nonce) || nonce < 0) throw new RangeError("Invalid Duel Keno nonce");
  assertSeed(clientSeed);
  const key = await crypto.subtle.importKey("raw", duelSeedBytes(serverSeed), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const encoder = new TextEncoder();
  const board = Array.from({ length: KENO_LIMITS.numbers }, (_, index) => index + 1);

  for (let end = board.length - 1; end > 0; end--) {
    const size = end + 1;
    const limit = 0xffffffff - 0xffffffff % size;
    let cursor = board.length - size;
    let swap: number | undefined;
    // Retry this shuffle step at the next cursor only if all eight words are rejected.
    while (swap === undefined) {
      const message = encoder.encode(`${clientSeed}:${nonce}:${cursor++}`);
      const digest = new DataView(await crypto.subtle.sign("HMAC", key, message));
      for (let offset = 0; offset < digest.byteLength; offset += 4) {
        const word = digest.getUint32(offset, false);
        if (word < limit) {
          swap = word % size;
          break;
        }
      }
    }
    [board[end], board[swap]] = [board[swap], board[end]];
  }

  return board.slice(0, KENO_LIMITS.drawn);
}
