import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { bcGameMinesPositions } from "./mines-v1.ts";

const serverSeed = "2adac50d386c3d6aefc6886c45560c0587a62f09fed61f24829a61fae795210e";
const clientSeed = "9b0d0b566d77c35a8ae586fec18a0b33";

test("BC.Game Mines98 replays the captured four-mine and 24-mine boards in order", async () => {
  assert.equal(await sha256Hex(serverSeed), "763aab4d9d97da1b90751202b0d12ad212148acc4c55a2726b12f9e426020705");
  assert.deepEqual(await bcGameMinesPositions(serverSeed, clientSeed, 0, 4), [19, 4, 2, 15]);
  assert.deepEqual(await bcGameMinesPositions(serverSeed, clientSeed, 15, 24),
    [17, 13, 18, 14, 7, 1, 2, 10, 15, 9, 8, 22, 11, 24, 20, 23, 12, 3, 4, 5, 19, 6, 0, 21]);
});

test("BC.Game Mines98 rejects invalid mine counts", async () => {
  for (const count of [0, 1.5, 25]) {
    await assert.rejects(bcGameMinesPositions(serverSeed, clientSeed, 15, count), RangeError);
  }
});
