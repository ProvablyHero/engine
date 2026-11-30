import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { drawLimboDemo, limboStats, simulateLimbo } from "../../games/limbo/index.ts";
import { shuffleLimboFromWord, shuffleLimboMultiplier } from "./limbo-v1.ts";

test("Shuffle Limbo reproduces the disclosed nonce 37 and saved commitment", async () => {
  const server = "6dd264d384b0348aa90ac598c6f569bcd56cfc52ce89a12fd05d5d5b8d5cee90";
  assert.equal(await sha256Hex(server), "094a75e2f168cb8f815450072a9cbcc71ae728855090707b5a35b73832d28734");
  assert.equal(await shuffleLimboMultiplier(server, "ir0kp813u", 37), 1.32);
  assert.equal(await shuffleLimboMultiplier("def", "abc", 1), 2.29);
});

test("Limbo caps display, floors results and uses a strict unrounded target threshold", () => {
  assert.equal(shuffleLimboFromWord(0), 1_000_000);
  assert.equal(shuffleLimboFromWord(2 ** 32 - 1), 1);
  assert.throws(() => shuffleLimboFromWord(2 ** 32), RangeError);
  assert.throws(() => limboStats(1.011), RangeError);
  const { winningWords, probability } = limboStats(1.32);
  assert.ok(Math.abs(probability - .75) < 1e-8);
  assert.deepEqual(drawLimboDemo(1.32, winningWords - 1), { multiplier: 1.32, won: true });
  assert.deepEqual(drawLimboDemo(1.32, winningWords), { multiplier: 1.32, won: false });
  assert.ok(limboStats(1_000_000).probability > 0);
});

test("fixed-stake Limbo simulations are deterministic and stop when the stake cannot be funded", () => {
  const config = { target: 2, bet: 1, bankroll: 10, bets: 50, sessions: 100, seed: "limbo-example" };
  const result = simulateLimbo(config);
  assert.deepEqual(result, simulateLimbo(config));
  assert.ok(result.completedBets < config.bets * config.sessions);
  assert.equal(result.expectedLoss, result.wagered * (1 - limboStats(2).rtp));
});
