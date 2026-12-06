import { FIXED_SESSION_LIMITS, simulatePayouts, validateFixedSession, type FixedSessionConfig, type FixedSessionResult } from "../../sim/fixed-outcome.ts";

export const KENO_LIMITS = { numbers: 40, drawn: 10, maxPicks: 10 } as const;
export const KENO_SIMULATION_LIMITS = FIXED_SESSION_LIMITS;
export type KenoSimulationConfig = FixedSessionConfig & { picks: number; payouts: readonly number[] };
export type KenoSimulationResult = FixedSessionResult;

function choose(n: number, k: number): number {
  let count = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) count = Math.round(count * (n - i + 1) / i);
  return count;
}

/** Exact counts over uniform, unordered draws. */
export function kenoStats(picks: number, payouts: readonly number[]) {
  if (!Number.isInteger(picks) || picks < 1 || picks > KENO_LIMITS.maxPicks || payouts.length !== picks + 1 ||
    Array.from(payouts).some(value => !Number.isFinite(value) || value < 0 || value > 1e6)) {
    throw new RangeError("Invalid Keno payout row");
  }
  const { numbers, drawn } = KENO_LIMITS;
  const total = choose(numbers, picks);
  const outcomes = Array.from({ length: picks + 1 }, (_, hits) => ({
    hits, probability: choose(drawn, hits) * choose(numbers - drawn, picks - hits) / total, multiplier: payouts[hits],
  }));
  const rtp = outcomes.reduce((sum, row) => sum + row.probability * row.multiplier, 0);
  const payoutChance = outcomes.reduce((sum, row) => sum + (row.multiplier > 0 ? row.probability : 0), 0);
  const profitChance = outcomes.reduce((sum, row) => sum + (row.multiplier > 1 ? row.probability : 0), 0);
  return { outcomes, rtp, payoutChance, profitChance, maxMultiplier: Math.max(...payouts) };
}

export function drawKenoDemo(count: number = KENO_LIMITS.drawn, next32 = () => crypto.getRandomValues(new Uint32Array(1))[0]): number[] {
  if (!Number.isInteger(count) || count < 1 || count > KENO_LIMITS.drawn) throw new RangeError("Invalid Keno draw size");
  const available = Array.from({ length: KENO_LIMITS.numbers }, (_, i) => i + 1);
  return Array.from({ length: count }, () => {
    const bound = Math.floor(2 ** 32 / available.length) * available.length;
    for (let attempt = 0; attempt < 128; attempt++) {
      const word = next32();
      if (!Number.isInteger(word) || word < 0 || word >= 2 ** 32) throw new RangeError("Invalid random word");
      if (word < bound) return available.splice(word % available.length, 1)[0];
    }
    throw new Error("Random source did not yield an acceptable word");
  });
}

export function validateKenoSimulation(config: KenoSimulationConfig) {
  validateFixedSession(config);
  return kenoStats(config.picks, config.payouts);
}

export function simulateKeno(config: KenoSimulationConfig, progress?: (completed: number) => void): KenoSimulationResult {
  const { outcomes, rtp } = validateKenoSimulation(config);
  let cumulative = 0;
  const thresholds = outcomes.map(row => cumulative += row.probability);
  return simulatePayouts(config, rtp, rng => {
    const fraction = rng.float();
    const hitCount = thresholds.findIndex(boundary => fraction < boundary);
    return config.payouts[hitCount === -1 ? config.picks : hitCount];
  }, progress);
}
