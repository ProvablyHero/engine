import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { bcGameKenoDraw } from "./keno-v1.ts";

const serverSeed = "7d733dff3b0761f10ae97d992205824c31e55f0b7beec68e107c3ec33167a009";
const clientSeed = "65e7fbf0c6a8acf22538e84114eb9166";

test("BC.Game Keno Single matches the saved hash and both ordered API draws", async () => {
  assert.equal(await sha256Hex(serverSeed), "4ca7e3b3d7e28f5440d4a9b968ebc41497858892fabd899e8702407c90c69ec5");
  assert.deepEqual(await bcGameKenoDraw(serverSeed, clientSeed, 16), [11, 17, 10, 9, 26, 7, 38, 28, 18, 33]);
  assert.deepEqual(await bcGameKenoDraw(serverSeed, clientSeed, 17), [37, 32, 11, 40, 24, 26, 21, 31, 5, 6]);
});

test("BC.Game Keno Single rejects an unrevealed seed and invalid nonces", async () => {
  await assert.rejects(bcGameKenoDraw("", clientSeed, 17), RangeError);
  for (const nonce of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    await assert.rejects(bcGameKenoDraw(serverSeed, clientSeed, nonce), RangeError);
  }
});
