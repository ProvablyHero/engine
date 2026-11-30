import { inverseMultiplierTicks, multiplierTargetStats } from "../../core/inverse-multiplier.ts";
import { simulateFixedOutcome, validateFixedSession, type FixedSessionConfig, type FixedSessionResult } from "../../sim/fixed-outcome.ts";

export type CrashSimulationConfig = FixedSessionConfig & { target: number };
export type CrashSimulationResult = FixedSessionResult;
export const crashStats = multiplierTargetStats;

export function drawCrashDemo(word = crypto.getRandomValues(new Uint32Array(1))[0]) {
  return { multiplier: inverseMultiplierTicks(word) / 100, word };
}

export function validateCrashSimulation(config: CrashSimulationConfig) {
  validateFixedSession(config);
  return crashStats(config.target);
}

export function simulateCrash(config: CrashSimulationConfig, progress?: (completed: number) => void): CrashSimulationResult {
  const { winningWords, rtp } = validateCrashSimulation(config);
  return simulateFixedOutcome(config, rtp, config.target, rng => rng.next32() < winningWords, progress);
}
