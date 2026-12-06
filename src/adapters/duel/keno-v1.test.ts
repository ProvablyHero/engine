import assert from "node:assert/strict";
import { test } from "node:test";
import { duelKenoDraw } from "./keno-v1.ts";
import { duelServerSeedHash } from "./seed.ts";

test("Duel Keno matches the ordered example published in Duel's Keno fairness guide", async () => {
  const draw = await duelKenoDraw("72fd40e4d9866aa8d0894461f8f3a23ead87d2e165bc4dc6212719c7f7da83fb", "4nAG7A714SPliuM2", 2459);
  assert.deepEqual(draw, [11, 6, 5, 10, 30, 38, 28, 26, 34, 3]);
});

test("Duel Keno matches the captured nonce 19 draw and commitment", async () => {
  const seed = "7ceae8e659a2c3a38fb85289cb534cd747cbb8f60a988da3b24d47681a679ad4";
  const draw = await duelKenoDraw(seed, "1kmgpre03spLczBi", 19);
  assert.deepEqual([...draw].sort((a, b) => a - b), [3, 14, 15, 18, 19, 22, 27, 28, 31, 37]);
  assert.equal(await duelServerSeedHash(seed), "e914fb7d6fc7a02e6462bba98b8b9e7be2a42604fecd254981cb0527b0582a2c");
});
