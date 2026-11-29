import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { diceStats, diceWinsForRules } from "../../games/dice/index.ts";
import { shuffleDiceFromWord, shuffleDiceRoll } from "./dice-v1.ts";

test("Shuffle nonce 124 replays the captured roll and saved commitment", async () => {
  const serverSeed = "19d24ddcf5d02d97d643707cea313fc01f81cf452455bf54ad7b8528cc24ae1b";
  assert.equal(await sha256Hex(serverSeed), "caa1ba39a744424d2bdd1334d726e8af0edb88781423877fca54dda9b56e6b36");
  assert.deepEqual(await shuffleDiceRoll(serverSeed, "7tvh135iq0", 124), { ticks: 426, value: 4.26 });
});

test("Shuffle includes both grid endpoints and uses strict thresholds", () => {
  assert.equal(shuffleDiceFromWord(0).ticks, 0);
  assert.equal(shuffleDiceFromWord(0xffffffff).ticks, 10000);
  const over = { profile: "shuffle-v1", mode: "over", chanceBps: 1000, houseEdge: 0.01 } as const;
  assert.equal(diceStats(over).threshold, 9000);
  assert.equal(diceStats(over).multiplier, 9.9);
  assert.equal(diceWinsForRules(9000, over), false);
  assert.equal(diceWinsForRules(9001, over), true);
  const under = { ...over, mode: "under" } as const;
  assert.equal(diceWinsForRules(999, under), true);
  assert.equal(diceWinsForRules(1000, under), false);
});
