import { hmacSha512, toHex } from "../../core/crypto.ts";
import { assertSeed } from "../../core/input.ts";

export async function gamdomSeedDigest(serverSeed: string, clientSeed: string, nonce: number): Promise<string> {
  if (!/^[0-9a-f]{64}$/i.test(serverSeed)) throw new TypeError("Expected a revealed Gamdom server seed");
  assertSeed(clientSeed);
  if (!Number.isSafeInteger(nonce) || nonce < 0) throw new RangeError("Invalid Gamdom nonce");

  return toHex(await hmacSha512(serverSeed, `${clientSeed}-${nonce}`));
}

/** First complete 40-bit word below one trillion, shared by Dice and Plinko. */
export async function gamdomSeedWord(serverSeed: string, clientSeed: string, nonce: number): Promise<number> {
  const hex = await gamdomSeedDigest(serverSeed, clientSeed, nonce);
  for (let offset = 0; offset + 10 <= hex.length; offset += 10) {
    const word = Number.parseInt(hex.slice(offset, offset + 10), 16);
    if (word < 1_000_000_000_000) return word;
  }
  throw new Error("Gamdom digest has no usable word");
}
