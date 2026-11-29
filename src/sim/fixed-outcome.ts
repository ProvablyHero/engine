import { xoshiro128ss, type Prng } from "../core/prng.ts";

export const FIXED_SESSION_LIMITS = { maxBets: 100_000, maxSessions: 10_000, maxTotal: 10_000_000 } as const;
export type FixedSessionConfig = { bet: number; bankroll: number; bets: number; sessions: number; seed: string };
export type FixedSessionResult = {
  mean: number; median: number; p10: number; p90: number; bustRate: number; profitRate: number;
  wagered: number; expectedLoss: number; observedRtp: number | null; completedBets: number;
  checkpoints: number[]; samples: number[][]; medianPath: number[];
};

export function validateFixedSession(config: FixedSessionConfig): void {
  const { bet, bankroll, bets, sessions, seed } = config;
  const { maxBets, maxSessions, maxTotal } = FIXED_SESSION_LIMITS;
  if (!Number.isFinite(bet) || bet < .01 || bet > 1e6 || !Number.isFinite(bankroll) || bankroll < 1 ||
    bankroll > 1e9 || bankroll < bet || !Number.isInteger(bets) || bets < 1 || bets > maxBets ||
    !Number.isInteger(sessions) || sessions < 1 || sessions > maxSessions || bets * sessions > maxTotal ||
    typeof seed !== "string" || !/^[A-Za-z0-9._:-]{1,64}$/.test(seed)) {
    throw new RangeError("Invalid or excessive simulation settings");
  }
}

/** Callers validate the session and supply a draw for the selected game. */
export function simulateFixedOutcome(
  config: FixedSessionConfig, rtp: number, multiplier: number, wins: (rng: Prng) => boolean,
  progress?: (completed: number) => void,
): FixedSessionResult {
  return simulatePayouts(config, rtp, rng => wins(rng) ? multiplier : 0, progress);
}

export function simulatePayouts(
  config: FixedSessionConfig, rtp: number, grossMultiplier: (rng: Prng) => number,
  progress?: (completed: number) => void,
): FixedSessionResult {
  const { bet, bankroll, bets, sessions, seed } = config;
  const rng = xoshiro128ss(seed);
  const checkpoints = [...new Set(Array.from({ length: 51 }, (_, i) => Math.floor(i * bets / 50)))];
  const paths = checkpoints.map(() => [] as number[]);
  const samples: number[][] = [];
  const endings: number[] = [];
  let stopped = 0, profitable = 0, completedBets = 0, wagered = 0, returned = 0;

  for (let session = 0; session < sessions; session++) {
    let balance = bankroll;
    let index = 1;
    const sample = [balance];
    paths[0].push(balance);
    for (let n = 1; n <= bets; n++) {
      if (balance + bet * 1e-12 < bet) break;
      const payout = bet * grossMultiplier(rng);
      balance = Math.max(0, balance - bet + payout);
      wagered += bet;
      returned += payout;
      completedBets++;
      if (n === checkpoints[index]) {
        paths[index].push(balance);
        sample.push(balance);
        index++;
      }
    }

    while (index < checkpoints.length) {
      paths[index].push(balance);
      sample.push(balance);
      index++;
    }
    if (balance + bet * 1e-12 < bet) stopped++;
    if (balance > bankroll) profitable++;
    endings.push(balance);
    if (session < 20) samples.push(sample);
    if (session % 25 === 0 || session === sessions - 1) progress?.(session + 1);
  }

  const quantile = (values: number[], q: number) => {
    const position = (values.length - 1) * q;
    const i = Math.floor(position);
    return values[i] + (values[Math.min(i + 1, values.length - 1)] - values[i]) * (position - i);
  };
  const sorted = (values: number[]) => values.sort((a, b) => a - b);
  sorted(endings);
  return {
    mean: endings.reduce((a, b) => a + b, 0) / sessions, median: quantile(endings, .5),
    p10: quantile(endings, .1), p90: quantile(endings, .9), bustRate: stopped / sessions,
    profitRate: profitable / sessions, wagered, expectedLoss: wagered * (1 - rtp),
    observedRtp: wagered ? returned / wagered : null, completedBets, checkpoints, samples,
    medianPath: paths.map(path => quantile(sorted(path), .5)),
  };
}
