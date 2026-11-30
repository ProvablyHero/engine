import assert from "node:assert/strict";
import { test } from "node:test";
import { drawCrashDemo, simulateCrash } from "../../games/crash/index.ts";
import { shuffleCrashReplay, SHUFFLE_CRASH_MAX_RESULT } from "./crash-v1.ts";

test("Shuffle Crash replays round 4234099 and derives its preceding full hash", async () => {
  assert.deepEqual(await shuffleCrashReplay("60a2527d6ed508ddec2c5cd4f82330112e86e186b1bbbf47640b007c619bd154"), {
    multiplier: 4.5,
    previousHash: "b53e2082605a99d283ffa34bccdf80044934353cd2b9415f1d8f93fc397e29d5",
  });
  await assert.rejects(shuffleCrashReplay("abcd"), RangeError);
  assert.equal(drawCrashDemo(0).multiplier, SHUFFLE_CRASH_MAX_RESULT);
  assert.equal(drawCrashDemo(2 ** 32 - 1).multiplier, 1);
});

test("fixed auto cash-out simulation is reproducible", () => {
  const config = { target: 3, bankroll: 20, bet: 1, bets: 50, sessions: 10, seed: "crash-example" };
  assert.deepEqual(simulateCrash(config), simulateCrash(config));
});
