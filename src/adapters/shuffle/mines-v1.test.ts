import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { shuffleMinesPositions } from "./mines-v1.ts";

const serverSeed = "89c6f73026018400ca28f6bb8e5bfff389cbbf660f110c96eece1b2d6a819a54";
const serverSeedHash = "6baf3e81d67ae5598358b15194463fb62df5c4c426beccc68f4ecf5db3dba853";
const clientSeed = "9jvosu2smt";

test("Shuffle Mines replays nonce 20 and a 24-mine round across three HMAC blocks", async () => {
  assert.equal(await sha256Hex(serverSeed), serverSeedHash);
  assert.deepEqual(await shuffleMinesPositions(serverSeed, clientSeed, 20, 1), [5]);
  assert.deepEqual(await shuffleMinesPositions(serverSeed, clientSeed, 16, 24), [15, 5, 22, 6, 7, 19, 4, 10, 12, 23, 3, 21, 20, 18, 9, 14, 11, 2, 13, 8, 0, 24, 16, 1]);
  await assert.rejects(shuffleMinesPositions(serverSeed, clientSeed, 20, 25), RangeError);
});

test("Shuffle Mines example matches three observed positions and the full pre-play hash", async () => {
  const server = "3400f6399f034defd5dffd8a3be7493f4f48daa5ec7a3376225e005459d000e8";
  assert.equal(await sha256Hex(server), "4aacd11c9140c0e1adbfdcdf782e86b3b9e4b2277c5912295ce0384ac73e2244");
  assert.deepEqual(await shuffleMinesPositions(server, "ln8sc9kjj5", 3, 3), [22, 6, 11]);
});
