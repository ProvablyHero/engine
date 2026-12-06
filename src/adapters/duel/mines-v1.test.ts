import assert from "node:assert/strict";
import { test } from "node:test";
import { duelMinesPositions } from "./mines-v1.ts";
import { duelServerSeedHash } from "./seed.ts";

test("Duel Mines matches the published three-mine example", async () => {
  const positions = await duelMinesPositions("cb8bd577e2b1f62e91c0fe5296c145330bc8ae4307729a372aa4fe639a5af24c", "62OUyVeUGCRnTpU6", 9521, 3);
  assert.deepEqual(positions, [3, 4, 11]);
});

test("Duel Mines checks the captured nonce 5, its commitment and supported mine counts", async () => {
  const seed = "908c89db475f2d663cb353f6c59ff2d4087d27948c72be724410ee896c12d2bc";
  const clientSeed = "vkivohYBzyBVHmRu";
  assert.deepEqual(await duelMinesPositions(seed, clientSeed, 5, 9), [4, 7, 8, 13, 15, 16, 18, 20, 22]);
  assert.equal(await duelServerSeedHash(seed), "3c55a9d00fbac71656c99d8db0065dbebbc3f1e9c6660a2fc364f6076f86eae4");
  const manyMines = await duelMinesPositions(seed, clientSeed, 5, 24);
  assert.equal(new Set(manyMines).size, 24);
  assert((await duelMinesPositions(seed, clientSeed, 5, 1)).every(tile => manyMines.includes(tile)));
  await assert.rejects(duelMinesPositions(seed, clientSeed, 5, 25), RangeError);
});
