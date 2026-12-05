import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { gamdomPlinkoSlot } from "./plinko-v1.ts";

const serverSeed = "147539445a8d98498d29d73b3b9e02eefc3be05750861ceb7868d0b5f2ca7355";
const clientSeed = "urvj23ztir";

test("Gamdom matches the saved commitment and disclosed Plinko buckets", async () => {
  assert.equal(await sha256Hex(serverSeed), "3f6ba72880c810a1247221aa193e92b0110939156130792f29b0788717f1849f");
  assert.equal(await gamdomPlinkoSlot(serverSeed, clientSeed, 86, 16), 11);
  assert.equal(await gamdomPlinkoSlot(serverSeed, clientSeed, 91, 16), 8);
  // Nonce 7's first ten hex characters are above the rejection threshold.
  assert.equal(await gamdomPlinkoSlot(serverSeed, clientSeed, 7, 12), 4);
});

test("Gamdom requires a revealed hex seed and valid rows and nonce", async () => {
  await assert.rejects(gamdomPlinkoSlot("example", clientSeed, 86, 16), TypeError);
  await assert.rejects(gamdomPlinkoSlot(serverSeed, clientSeed, -1, 16), RangeError);
  await assert.rejects(gamdomPlinkoSlot(serverSeed, clientSeed, 86, 17), RangeError);
});
