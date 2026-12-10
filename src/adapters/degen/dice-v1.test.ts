import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { degenDiceRoll } from "./dice-v1.ts";

test("Degen Dice reproduces disclosed Over and Under rolls with the matching seed hash", async () => {
  const serverSeed = "be443185b068d85bd727b484f9c71e0996d69a2a840203b46c4d97347c29a2a3";
  const clientSeed = "65197783DE2304BA";
  assert.equal(await sha256Hex(serverSeed), "ee17075814bdbbfb90ead577a3b0b9717f1f2eaa2ded6f7359bdb38fca3ceeac");
  assert.deepEqual(await degenDiceRoll(serverSeed, clientSeed, 4), { ticks: 9759, value: 97.59 });
  assert.deepEqual(await degenDiceRoll(serverSeed, clientSeed, 69), { ticks: 1828, value: 18.28 });
  assert.notDeepEqual(await degenDiceRoll(serverSeed, clientSeed.toLowerCase(), 69), { ticks: 1828, value: 18.28 });
});
