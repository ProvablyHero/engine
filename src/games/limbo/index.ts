import { LIMBO_LIMITS, LIMBO_NUMERATOR, LIMBO_WORDS, shuffleLimboFromWord } from "../../adapters/shuffle/limbo-v1.ts";
import { FIXED_SESSION_LIMITS, simulateFixedOutcome, validateFixedSession, type FixedSessionConfig, type FixedSessionResult } from "../../sim/fixed-outcome.ts";

export const LIMBO_SIMULATION_LIMITS = FIXED_SESSION_LIMITS;
export type LimboSimulationConfig = FixedSessionConfig & { target: number };
export type LimboSimulationResult = FixedSessionResult;

export function limboStats(target: number) {
  const ticks = Math.round(target * 100);
  if (!Number.isFinite(target) || target < LIMBO_LIMITS.minTarget || target > LIMBO_LIMITS.maxTarget || ticks / 100 !== target) {
    throw new RangeError("Invalid Limbo target multiplier");
  }
  // Compare the unrounded multiplier to the target. Words that give exactly the target lose.
  const winningWords = Math.floor((LIMBO_NUMERATOR - 1) / ticks);
  const probability = winningWords / LIMBO_WORDS;
  const rtp = probability * target;
  return { target, winningWords, probability, rtp, fairMultiplier: 1 / probability };
}

export function drawLimboDemo(target: number, word = crypto.getRandomValues(new Uint32Array(1))[0]) {
  const multiplier = shuffleLimboFromWord(word);
  return { multiplier, won: word < limboStats(target).winningWords };
}

export function validateLimboSimulation(config: LimboSimulationConfig) {
  validateFixedSession(config);
  return limboStats(config.target);
}

export function simulateLimbo(config: LimboSimulationConfig, progress?: (completed: number) => void): LimboSimulationResult {
  const { probability, rtp } = validateLimboSimulation(config);
  return simulateFixedOutcome(config, rtp, config.target, rng => rng.float() < probability, progress);
}
