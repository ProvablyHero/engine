import { multiplierTargetStats } from "../../core/inverse-multiplier.ts";
import { shuffleLimboFromWord } from "../../adapters/shuffle/limbo-v1.ts";
import { FIXED_SESSION_LIMITS, simulateFixedOutcome, validateFixedSession, type FixedSessionConfig, type FixedSessionResult } from "../../sim/fixed-outcome.ts";

export const LIMBO_SIMULATION_LIMITS = FIXED_SESSION_LIMITS;
export type LimboSimulationConfig = FixedSessionConfig & { target: number };
export type LimboSimulationResult = FixedSessionResult;

export const limboStats = multiplierTargetStats;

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
