import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { bchGamesKenoDraw } from "./keno-v1.ts";

const serverSeed = "b847fd79dbecad49711363ad1953418ee8686a891edc4b45a1b124c0ac0e8b5d";
const clientSeed = "vHLQUgbXSPy9sGPJ";

test("BCH.games Keno matches the seed hash and ordered draws across two HMAC blocks", async () => {
  assert.equal(await sha256Hex(serverSeed), "e611ae6acc70573e4f44dd9efbff32a9b3aa0495fb3eb92d2607bd782adea399");
  assert.deepEqual(await bchGamesKenoDraw(serverSeed, clientSeed, 109), [39, 33, 27, 34, 3, 38, 31, 35, 8, 5]);
  assert.deepEqual(await bchGamesKenoDraw(serverSeed, clientSeed, 125), [19, 22, 12, 33, 25, 36, 1, 38, 27, 37]);
});

test("BCH.games Keno rejects an unrevealed seed and invalid nonce", async () => {
  await assert.rejects(bchGamesKenoDraw("", clientSeed, 125), RangeError);
  await assert.rejects(bchGamesKenoDraw(serverSeed, clientSeed, -1), RangeError);
});
