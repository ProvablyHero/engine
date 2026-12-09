import assert from "node:assert/strict";
import { test } from "node:test";
import { BCH_GAMES_CRASH_BLOCK_HASH, bchGamesCrashReplay } from "./crash-v1.ts";

const roundHash = "91ef9556ad4e475a654851f0ccdad1140a3047a6d5e415ef0fcc984e7de7ad4f";

test("BCH.games Crash matches round 8291172 and the recorded preceding hash", async () => {
  assert.deepEqual(await bchGamesCrashReplay(roundHash.toUpperCase(), BCH_GAMES_CRASH_BLOCK_HASH.toUpperCase()), {
    multiplier: 2.39,
    previousHash: "a83e3f9a581df6c48331b880a1f439a4a6b000ed1b7e515b14e2769f1ce37dae",
  });
});

test("BCH.games Crash rejects invalid round hashes and other chain salts", async () => {
  await assert.rejects(bchGamesCrashReplay("bad"), RangeError);
  await assert.rejects(bchGamesCrashReplay(roundHash, "0".repeat(64)), RangeError);
});
