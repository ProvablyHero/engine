import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { bcGameLimboMultiplier } from "./limbo-v1.ts";

const serverSeed = "f26fe490d3a06c77dff8ef4150709ecc683ea326a063bde154890e5ab2070b30";
const clientSeed = "a2bba31657d5d925f8d36a0a8fec725d";

test("BC.Game Limbo98 matches the seed commitment and captured results", async () => {
  assert.equal(await sha256Hex(serverSeed), "1fca6c36c5d3a5f5f8f15766877426684f7e3739caf0d463f9f144757e182499");
  assert.equal(await bcGameLimboMultiplier(serverSeed, clientSeed, 0), 1.47);
  assert.equal(await bcGameLimboMultiplier(serverSeed, clientSeed, 15), 2.8);
  assert.equal(await bcGameLimboMultiplier(serverSeed, clientSeed, 38), 11.95);
});

test("BC.Game Limbo98 rejects an unrevealed server seed and invalid nonce", async () => {
  await assert.rejects(bcGameLimboMultiplier("", clientSeed, 38), RangeError);
  await assert.rejects(bcGameLimboMultiplier(serverSeed, clientSeed, -1), RangeError);
});
