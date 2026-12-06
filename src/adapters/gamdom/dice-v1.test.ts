import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { gamdomDiceRoll } from "./dice-v1.ts";

const serverSeed = "a44049f72ce8e4f53c8eb17be3733fb08bdb07172f8531d527729581e6491db9";
const clientSeed = "7bestontws";

test("Gamdom Dice reproduces raw and displayed results after disclosure", async () => {
  assert.equal(await sha256Hex(serverSeed), "45b59a7b6c00069dddeb6d3e186acad4b7468dfd98234df64de07b97cffd9015");
  assert.deepEqual(await gamdomDiceRoll(serverSeed, clientSeed, 1), { raw: 113231781, ticks: 1132, value: 11.32 });
  // The first word is rejected for nonces 11 and 19.
  assert.deepEqual(await gamdomDiceRoll(serverSeed, clientSeed, 11), { raw: 113656645, ticks: 1136, value: 11.36 });
  assert.deepEqual(await gamdomDiceRoll(serverSeed, clientSeed, 19), { raw: 806231164, ticks: 8062, value: 80.62 });
  assert.deepEqual(await gamdomDiceRoll(serverSeed, clientSeed, 20), { raw: 225622992, ticks: 2256, value: 22.56 });
});

test("Gamdom Dice rejects invalid seed and nonce inputs", async () => {
  await assert.rejects(gamdomDiceRoll("not a seed", clientSeed, 19), TypeError);
  await assert.rejects(gamdomDiceRoll(serverSeed, clientSeed, -1), RangeError);
});
