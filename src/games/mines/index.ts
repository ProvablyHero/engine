import { SHUFFLE_MINES_LIMITS } from "../../adapters/shuffle/mines-v1.ts";
import { FIXED_SESSION_LIMITS, simulateFixedOutcome, validateFixedSession, type FixedSessionConfig, type FixedSessionResult } from "../../sim/fixed-outcome.ts";

export const MINES_TILE_COUNT = SHUFFLE_MINES_LIMITS.tiles;
export const MINES_SHUFFLE_RTP = .99;
export const MINES_SIMULATION_LIMITS = FIXED_SESSION_LIMITS;

export type MinesSettings = { mineCount: number; safePicks: number };
export type MinesSimulationConfig = MinesSettings & FixedSessionConfig;
export type MinesSimulationResult = FixedSessionResult;

function validateMineCount(mineCount: number) {
  if (!Number.isInteger(mineCount) || mineCount < 1 || mineCount >= MINES_TILE_COUNT) {
    throw new RangeError("Choose between 1 and 24 mines");
  }
}

/** Uniform boards. All k selected cells must be safe to reach the target. */
export function minesStats({ mineCount, safePicks }: MinesSettings) {
  validateMineCount(mineCount);
  const safeTiles = MINES_TILE_COUNT - mineCount;
  if (!Number.isInteger(safePicks) || safePicks < 1 || safePicks > safeTiles) {
    throw new RangeError("Safe picks must fit on the board");
  }
  let probability = 1;
  for (let i = 0; i < safePicks; i++) probability *= (safeTiles - i) / (MINES_TILE_COUNT - i);

  const fairMultiplier = 1 / probability;
  return {
    probability,
    fairMultiplier,
    multiplier: MINES_SHUFFLE_RTP * fairMultiplier,
    nextSafeProbability: (safeTiles - safePicks) / (MINES_TILE_COUNT - safePicks),
    rtp: MINES_SHUFFLE_RTP,
  };
}

/** Uniform local demo boards, using rejection sampling to avoid modulo bias. */
export function drawMinesDemo(mineCount: number, next32 = () => crypto.getRandomValues(new Uint32Array(1))[0]): number[] {
  validateMineCount(mineCount);
  const remaining = Array.from({ length: MINES_TILE_COUNT }, (_, tile) => tile);
  return Array.from({ length: mineCount }, () => {
    const limit = Math.floor(2 ** 32 / remaining.length) * remaining.length;
    for (let attempt = 0; attempt < 128; attempt++) {
      const word = next32();
      if (!Number.isInteger(word) || word < 0 || word >= 2 ** 32) throw new RangeError("Invalid random word");
      if (word < limit) return remaining.splice(word % remaining.length, 1)[0];
    }
    throw new Error("Random source did not yield an acceptable word");
  });
}

export function validateMinesSimulation(config: MinesSimulationConfig): void {
  minesStats(config);
  validateFixedSession(config);
}

export function simulateMines(config: MinesSimulationConfig, progress?: (completed: number) => void): MinesSimulationResult {
  validateMinesSimulation(config);
  const { probability, multiplier, rtp } = minesStats(config);
  return simulateFixedOutcome(config, rtp, multiplier, rng => rng.float() < probability, progress);
}
