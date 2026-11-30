export const MULTIPLIER_WORDS = 2 ** 32;
const numerator = 99 * MULTIPLIER_WORDS;
export const MULTIPLIER_TARGETS = { minTarget: 1.01, maxTarget: 1_000_000 } as const;

export function inverseMultiplierTicks(word: number) {
  if (!Number.isInteger(word) || word < 0 || word >= MULTIPLIER_WORDS) throw new RangeError("Invalid multiplier random word");
  return Math.max(100, Math.floor(numerator / (word + 1)));
}

export function multiplierTargetStats(target: number) {
  const ticks = Math.round(target * 100);
  if (!Number.isFinite(target) || target < MULTIPLIER_TARGETS.minTarget || target > MULTIPLIER_TARGETS.maxTarget || ticks / 100 !== target) {
    throw new RangeError("Invalid target multiplier");
  }
  // The model uses the unrounded cutoff and requires a result above the target.
  const winningWords = Math.floor((numerator - 1) / ticks);
  const probability = winningWords / MULTIPLIER_WORDS;
  return { target, winningWords, probability, rtp: probability * target, fairMultiplier: 1 / probability };
}
