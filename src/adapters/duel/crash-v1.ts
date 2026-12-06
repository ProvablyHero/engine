import { duelSeedBytes } from "./seed.ts";

export const DUEL_CRASH_V1 = {
  id: "duel-crash-v1", operator: "duel", game: "crash", algorithmVersion: "v1", status: "verified",
} as const;

export const DUEL_CRASH_MAX_RESULT = Math.floor(2 ** 32 * 0.999 * 100) / 100;

/** Replays a completed round using the Quicknet signature shown in Duel's fairness panel. */
export async function duelCrashReplay(serverSeed: string, drandSignature: string): Promise<number> {
  if (!/^[a-f0-9]{96}$/i.test(drandSignature)) throw new RangeError("Expected a 48-byte drand signature in hex");
  const signatureBytes = Uint8Array.from(drandSignature.match(/../g)!, hex => Number.parseInt(hex, 16));
  const message = new TextEncoder().encode(`${new TextDecoder().decode(signatureBytes)}:0`);
  const key = await crypto.subtle.importKey("raw", duelSeedBytes(serverSeed), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new DataView(await crypto.subtle.sign("HMAC", key, message));
  return Math.max(1, 2 ** 32 / (digest.getUint32(0, false) + 1) * 0.999);
}
