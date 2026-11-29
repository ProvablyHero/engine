import assert from "node:assert/strict";
import { test } from "node:test";
import { drawMinesDemo, minesStats, simulateMines } from "./index.ts";

test("Mines cash-out odds and multiplier match captured examples and extremes", () => {
  const one = minesStats({ mineCount: 1, safePicks: 4 });
  assert.ok(Math.abs(one.probability - 21 / 25) < 1e-12);
  assert.ok(Math.abs(one.multiplier - 1.1785714285714286) < 1e-12);
  assert.equal(minesStats({ mineCount: 24, safePicks: 1 }).multiplier, 24.75);
  const rare = minesStats({ mineCount: 12, safePicks: 13 });
  assert.ok(Math.abs(rare.multiplier - 5148297) < 1e-7);
  assert.equal(rare.nextSafeProbability, 0);
  assert.throws(() => minesStats({ mineCount: 24, safePicks: 2 }), RangeError);
});

test("demo boards contain unique positions and skip the modulo tail", () => {
  const draws = [0xffffffff, 0, 0, 0];
  assert.deepEqual(drawMinesDemo(3, () => draws.shift()!), [0, 1, 2]);
  assert.equal(new Set(drawMinesDemo(24, () => 0)).size, 24);
});

test("Mines simulations reproduce, cap wagers and account for bankroll stops", () => {
  const config = { mineCount: 24, safePicks: 1, bet: 1, bankroll: 1, bets: 20, sessions: 100, seed: "Mines-test" };
  const result = simulateMines(config);
  assert.deepEqual(result, simulateMines(config));
  assert.ok(result.bustRate > .8);
  assert.ok(result.completedBets < config.bets * config.sessions);
  assert.ok(Math.abs(result.expectedLoss - result.wagered * .01) < 1e-10);
  assert.throws(() => simulateMines({ ...config, bets: 100_000, sessions: 10_000 }), RangeError);
});
