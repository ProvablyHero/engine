# ProvablyHero Engine

**Replay completed Plinko, Dice, Mines, Keno, Limbo and Crash rounds.** ProvablyHero Engine provides browser-side odds, RTP, bankroll simulations and versioned replay adapters for [ProvablyHero](https://provablyhero.com).

[Try the tools](https://provablyhero.com/tools) · [Replay a supported bet](https://provablyhero.com/verify) · [Adapter status](https://provablyhero.com/status) · [Issues](https://github.com/ProvablyHero/engine/issues) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

The runtime has no third-party dependencies, network requests, database access or secrets. It uses Web Crypto and runs in browsers, Cloudflare Workers and Node.

## Run it locally

Use **Node 22.18 or newer** (native TypeScript support) and npm:

```sh
git clone https://github.com/ProvablyHero/engine.git
cd engine
npm ci --ignore-scripts
npm test
node examples/verify-stake.ts
node examples/verify-bch-games.ts
```

This is a source package, not a published npm package. `private: true` prevents accidental npm publication; it does not control GitHub visibility. Browser apps can import the TypeScript source through their bundler. In a sibling checkout, use `"@provablyhero/engine": "file:../engine"` and import `@provablyhero/engine`, `@provablyhero/engine/plinko` or `@provablyhero/engine/sim` or `@provablyhero/engine/dice`.

## Replay Stake Plinko in five lines

The runnable [example](examples/verify-stake.ts) uses **synthetic reference inputs**, not a real Stake bet. Replace them with your revealed server seed, the commitment saved before play, client seed, nonce, rows and recorded slot:

```ts
import { stakePlinkoPath, sha256Hex } from "../src/index.ts";
const bet = { serverSeed: "synthetic-stake-reference-server", clientSeed: "synthetic-reference-client", nonce: 0, rows: 8, serverSeedHash: "7d532db31f6bc2455e8f4cbfd5e13954784391eef240c9575aaf33997e115267", slot: 2 };
if (await sha256Hex(bet.serverSeed) !== bet.serverSeedHash) throw new Error("Server seed commitment mismatch");
const result = await stakePlinkoPath(bet.serverSeed, bet.clientSeed, bet.nonce, bet.rows);
console.log({ matches: result.slot === bet.slot, slot: result.slot, path: result.path });
```

Stake support is `reference`: it implements the published scheme but we have no independently captured Stake rounds with recorded commitments. For an actual disclosed-round example, run `node examples/verify-bch-games.ts`.

A matching path/slot and server-seed commitment are specific checks. They do not prove operator solvency, withdrawals, every aspect of fairness or that a particular multiplier table was in use. The returned slot is **zero-based**; `0` means left and `1` means right in a path. This package does not supply operator payout tables or compare the payout of a bet.

Seed encoding depends on the adapter. Stake and BCH.games use the seed text, Duel.com decodes its hexadecimal server seed to bytes, and Shuffle Crash takes a disclosed round hash and a Bitcoin block hash. For seed-pair adapters, use the inputs required by the adapter and a nonnegative safe-integer nonce.

## Supported adapters

| Platform | Plinko | Dice | Limbo | Mines | Keno | Crash |
| --- | --- | --- | --- | --- | --- | --- |
| BC.Game | ✓ Verified | ✓ Verified | — | — | — | — |
| BCH.games | ✓ Verified | ✓ Verified | — | — | — | — |
| Duel.com | ✓ Verified | ✓ Verified | — | — | — | — |
| Duelbits | ◐ Reference | ◐ Reference | — | — | — | — |
| Stake | ◐ Reference | ◐ Reference | — | — | — | — |
| Shuffle.com | ✓ Verified | ✓ Verified | ✓ Verified | ✓ Verified | ✓ Verified | ✓ Verified |

Live status, evidence and the date each adapter was last checked: [provablyhero.com/status](https://provablyhero.com/status). Every change is listed in the [site changelog](https://provablyhero.com/changelog).

| Operator / game | Adapter | Status | Replay evidence |
| --- | --- | --- | --- |
| BCH.games Plinko, 8–16 rows | `bch-games-plinko-v1` | **verified** | Eight disclosed rounds; commitment, full-path and slot checks |
| BC.Game Classic Plinko, 8–16 rows | `bc-game-plinko-v1` | **verified** | Four disclosed Classic rounds with a recorded pre-bet hash, full paths and slots; seven additional replays |
| Stake Plinko, 8–16 rows | `stake-plinko-v1` | **reference** | Official scheme, four synthetic vectors, three community-reported historical paths (2018), independent Node crypto oracle |
| BCH.games Dice | `bch-games-dice-v1` | **verified** | Three disclosed results; one complete pre-bet hash/disclosure sequence; captured payout rules |
| BC.Game ClassicDice98 | `bc-game-dice-v1` | **verified** | Two disclosed results; pre-bet 48-character hash-prefix screenshot and later disclosure |
| BC.Game Dice98 | `bc-game-dice98-v1` | **verified** | Six disclosed results; pre-bet hash/client-prefix screenshot with clipping and filename-time provenance documented |
| Stake Dice | `stake-dice-v1` | **reference** | Official HMAC documentation, captured fairness code and synthetic examples; no disclosed Dice round |
| Duelbits Dice | `duelbits-dice-v1` | **reference** | Published SHA-256 ticket algorithm; no disclosed captured rounds. |
| Duelbits Plinko ticket | `duelbits-plinko-v1` | **reference** | Published ticket only; current v2 path, slot and payouts are not replayed. |
| Duel.com Dice, 0.00–100.00 | `duel-dice-v1` | **verified** | Thirteen captured results, full pre-bet commitment and later disclosure. Result replay only; payout tiers and settlement are separate. |
| Duel.com Plinko, 8–16 rows | `duel-plinko-v1` | **verified** | Eleven captured slots; full pre-request byte-seed commitment and later disclosure. Computed paths are not observed API paths. |
| Shuffle.com Plinko | `shuffle-plinko-v1` | **verified** | Captured paths and slots with a saved seed commitment |
| Shuffle.com Dice | `shuffle-dice-v1` | **verified** | Captured Over results and announced payout multipliers |
| Shuffle.com Limbo | `shuffle-limbo-v1` | **verified** | 22 disclosed multipliers with a saved seed commitment |
| Shuffle.com Mines | `shuffle-mines-v1` | **verified** | Captured mine positions and disclosed seed pairs |
| Shuffle.com Keno | `shuffle-keno-v1` | **verified** | 18 ordered draws with a saved seed commitment |
| Shuffle.com Crash | `shuffle-crash-v1` | **verified** | 29 crash points and 28 consecutive SHA-256 chain links |

`verified` means replay agreement with the captured disclosed rounds for the named adapter version. `reference` means an implementation of the documented algorithm without those independent real-round checks. Neither is a casino endorsement or a claim about future wins. Operator status on the website also depends on its separately reviewed data; adding an engine adapter does not automatically list an operator there.

BC.Game Plinko supports normal **Classic** mode only; Lightning and Left/Right side bias are excluded. Its official verifier consumes four-byte fractions from one HMAC-SHA512 block for `clientSeed:nonce`, using a strict `> 0.5` right-turn threshold.

Sources: [BC.Game verifier](https://github.com/bcgame-project/verify/blob/main/plinko.html), [Stake implementation](https://stake.com/provably-fair/implementation), [float conversion](https://stake.com/provably-fair/conversions), [Plinko mapping](https://stake.com/provably-fair/game-events), [BCH.games](https://bch.games) and the project capture notes described in [vector provenance](test-vectors/README.md).

## Exact mathematics and session estimates

```ts
import { slotProbabilities, rtp, atLeastOnce } from "../src/games/plinko/index.ts";
const probability = slotProbabilities(16)[0]; // 1 / 65,536 for one edge slot
const chanceIn1000 = atLeastOnce(probability, 1000);
const returnOfFlatTable = rtp(Array(9).fill(0.99)); // 0.99; example table, not an operator claim
```

- Slot probabilities: `C(rows, slot) / 2**rows`, with equal independent left/right decisions.
- RTP: the sum of slot probability × multiplier. The house edge is `1 - RTP`.
- Session simulation: seeded Monte Carlo estimates of balance paths, ruin, profit, drawdown and losing streaks. Rare outcomes may be missed. A deterministic simulation is reproducible, not a prediction of the next bet.
- Demo settlement and replay use bounded inputs; simulation workloads are capped.

## Tests and real-round vectors

```sh
npm test                 # types, unit tests, fixed vectors, release metadata and runnable examples
npm run test:unit        # mathematics, input limits, replay and simulation regressions
npm run security:check  # scan tracked files for known secret patterns
npm run security:history # scan fetched Git history and staged files
npm run security:audit  # lockfile dependency audit; needs network access
```

[Vector provenance and contribution rules](test-vectors/README.md) distinguish eight BCH.games disclosed rounds, synthetic Stake fixtures and historical community examples without recorded commitments. Tests run without fetching operator sites or the separate data repository. CI runs tests on Node 22.18, 24 and 26 with read-only repository permissions; the security workflow also runs weekly.

## Versions and layout

`ENGINE_VERSION`, package version and release tag must agree. The website displays the exported engine version in odds, simulation results and CSV downloads. Algorithm version (`v1`) is separate from engine semver (`0.6.0`) and payout table version (a capture date). GitHub Actions checks pushes. A site release requires refreshing the installed dependency from the sibling engine checkout before building and deploying.

```text
src/core/         Web Crypto, byte-to-float stream, input limits, PRNG and engine version
src/adapters/     Versioned operator-specific round replay
src/games/        Odds, payout models, demo settlement and game-specific simulation
src/sim/          Bounded session simulations and convergence
test-vectors/    Disclosed-round and explicitly synthetic fixtures
examples/         Runnable replay examples
```

The engine’s MIT license covers this code repository. Operator data and replay evidence have their own provenance. See the [adapter status page](https://provablyhero.com/status) for capture scope and source links.

## Bugs and contributions

Found a wrong result? [Open an issue](https://github.com/ProvablyHero/engine/issues) with engine/adapter versions, expected result and a minimal reproducer using already revealed seeds. [Contribution guide](CONTRIBUTING.md) · [Sensitive reports](SECURITY.md).

## Dice tools and evidence scope

[Dice tools](https://provablyhero.com/dice) include a demo, calculator and fixed-stake simulator. The illustrative model and captured BCH.games payout profile are separate. BC.Game replays explicitly select `Dice98` or `ClassicDice98`; their HMAC sliding-window conversion differs from Stake and BCH.games. Stake Dice uses a 10001-event grid and stays Reference. Operator payout formulas, server settlement and full replay evidence are separate checks. See [Dice model documentation](docs/dice-model.md) for model bounds and capture limitations.
