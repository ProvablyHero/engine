import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { shufflePlinkoPath } from "./plinko-v1.ts";

const serverSeed = "88e7fc0eeb25b464b95cde83a84135f4622a2f8b659d0f06f36664b7c3cf7748";
const clientSeed = "CfHcRJgi";
const serverSeedHash = "c2343a22b57ee9f9439edc83339db354816db37e7c67fd9716c4e00d471a24ca";


// Zero-stake rounds from the 2026-11-29 disclosed Shuffle capture.
test("Shuffle matches the saved commitment and captured paths across both HMAC blocks", async () => {
  assert.equal(await sha256Hex(serverSeed), serverSeedHash);
  const rounds = [
    { nonce: 25, rows: 12, path: [1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 0], slot: 6 },
    { nonce: 2, rows: 8, path: [0, 1, 1, 0, 1, 0, 0, 0], slot: 3 },
    { nonce: 16, rows: 16, path: [1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0], slot: 5 },
  ];
  for (const { nonce, rows, path, slot } of rounds) {
    assert.deepEqual(await shufflePlinkoPath(serverSeed, clientSeed, nonce, rows), { path, slot });
  }
});

test("Shuffle takes the exact nonce and rejects rows outside the documented range", async () => {
  // The published example labels this path nonce 1, but the published floats match nonce 0.
  assert.deepEqual(await shufflePlinkoPath("def", "abc", 0, 8), { path: [1, 1, 0, 1, 0, 1, 1, 0], slot: 5 });
  assert.equal((await shufflePlinkoPath("def", "abc", 1, 8)).slot, 4);
  await assert.rejects(shufflePlinkoPath(serverSeed, clientSeed, 25, 17), RangeError);
});
