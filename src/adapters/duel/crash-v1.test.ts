import assert from "node:assert/strict";
import { test } from "node:test";
import { duelCrashReplay } from "./crash-v1.ts";
import { duelServerSeedHash } from "./seed.ts";

test("Duel Crash replays completed round 1560582 and checks the published seed hash", async () => {
  const seed = "33310d064fda8b614509cf4f9f9fef96d7e91df6387b5170b3852de64fa83909";
  const signature = "95f1aa3d6f3647cf49ae64de4365e6f80a7166cc60dbfa4e022fac94c30594f1e157df51ca8177ee96a78383a2e0f744";
  assert.equal(await duelCrashReplay(seed, signature), 118.95106173951172);
  assert.equal(await duelServerSeedHash(seed), "496e31462c22461b5037d47a978fb97be2d3fc8a7c6a7665e02a8fb285e6f399");
  await assert.rejects(duelCrashReplay(seed, signature.slice(0, 64)), RangeError);
});

test("Duel Crash matches the example in the operator's fairness guide", async () => {
  const seed = "72ebf12bfaf8d996438fcf8a4a88c01dbb022c05f4ac831b392d196a67ff9261";
  const signature = "95812946c71502a50b85c0b6c8ad0bb821de4d5a2c011717ba0a668843295bfecd85aee347544c89cf809bad32a9d3fc";
  assert.ok(Math.abs(await duelCrashReplay(seed, signature) - 2.50130059562) < 1e-10);
});
