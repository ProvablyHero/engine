import assert from "node:assert/strict";
import { test } from "node:test";
import { gamdomCrashReplay } from "./crash-v1.ts";

const roundHash = "f2598cb307cd7ce7da4fa34ce30543becf441c4d8a43cdc5556139cbc1f3a3f4";

test("Gamdom reproduces the captured Crash result and its link", async () => {
  const result = await gamdomCrashReplay(roundHash);
  assert.deepEqual(result, {
    crashPoint: "19.29", previousHash: "6b4f95b4f2308bde1ed7989937822503ae50c6dc776dff006da14a08815738c9",
  });
  assert.deepEqual(await gamdomCrashReplay(roundHash.toUpperCase()), result);
  await assert.rejects(gamdomCrashReplay("not a hash"), RangeError);
});

test("Gamdom returns 1.00 when the full digest is divisible by 100", async () => {
  // The prefix alone would give a crash point above 2.00.
  const syntheticRound = "140".padStart(64, "0");
  assert.equal((await gamdomCrashReplay(syntheticRound)).crashPoint, "1.00");
});
