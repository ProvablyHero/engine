import assert from "node:assert/strict";
import { test } from "node:test";
import { BC_GAME_CRASH_BLOCK_HASH, bcGameCrashReplay } from "./crash-v1.ts";

const capturedHash = "df4d13c96b82fe246ad81346016de8485870b64e1308f9019e2aed242c493cec";

test("BC.Game Crash reproduces round 9874806 and its preceding hash", async () => {
  assert.deepEqual(await bcGameCrashReplay(capturedHash.toUpperCase(), BC_GAME_CRASH_BLOCK_HASH.toUpperCase()), {
    multiplier: 18.01,
    previousHash: "d6d3788c73d41813da471a3edac5c2a6fb593c136fad858e9a9e3b9de63cca48",
  });
});

test("BC.Game Crash reproduces the published worked example", async () => {
  const publishedHash = "67bfa0acaf94b0cb52ea860bd0dfa61617dd6e5ccf14d431eff03816b65a5425";
  const { multiplier } = await bcGameCrashReplay(publishedHash);
  assert.equal(multiplier, 1.82);
});

test("BC.Game Crash rejects a malformed round hash or a different chain's salt", async () => {
  await assert.rejects(bcGameCrashReplay("bad"), RangeError);
  await assert.rejects(bcGameCrashReplay(capturedHash, "0".repeat(64)), RangeError);
});
