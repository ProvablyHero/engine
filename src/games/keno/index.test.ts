import assert from "node:assert/strict";
import { test } from "node:test";
import { drawKenoDemo, kenoStats, simulateKeno } from "./index.ts";

test("Keno models the hit distribution, positive returns and break-even outcomes", () => {
  const stats = kenoStats(1, [.7, 1.85]);
  assert.deepEqual(stats.outcomes.map(row => row.probability), [.75, .25]);
  assert.equal(stats.payoutChance, 1);
  assert.equal(stats.profitChance, .25);
  assert.ok(Math.abs(stats.rtp - .9875) < 1e-12);
  assert.throws(() => kenoStats(10, [0, 1]), RangeError);
  assert.equal(new Set(drawKenoDemo(10, () => 0)).size, 10);
});

test("Keno simulation is reproducible and observes its work limit", () => {
  const config = { picks: 1, payouts: [0, 3.96], bet: 1, bankroll: 5, bets: 20, sessions: 100, seed: "Keno-test" };
  const result = simulateKeno(config);
  assert.deepEqual(result, simulateKeno(config));
  assert(result.completedBets < config.bets * config.sessions);
  assert(result.bustRate > 0);
  assert.throws(() => simulateKeno({ ...config, bets: 100000, sessions: 10000 }), RangeError);
});
