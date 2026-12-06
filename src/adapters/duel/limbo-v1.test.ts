import assert from "node:assert/strict";
import { test } from "node:test";
import { duelLimboMultiplier } from "./limbo-v1.ts";
import { duelServerSeedHash } from "./seed.ts";

test("Duel Limbo reproduces the six-decimal raw roll and byte-seed commitment", async () => {
  const seed = "370977afbd19cf0ceaad576898df71a03b06efac5edd26776812374c44935603";
  const client = "EABAE3RgwJrXIJw7";
  assert.equal(await duelLimboMultiplier(seed, client, 43), 18.723800);
  assert.equal(await duelLimboMultiplier(seed, client, 0), 1.271156);
  assert.equal(await duelServerSeedHash(seed), "7c07f77f7a31be66324d001faacfa124f1752c48479f6bbb222e0bfc6f4f8ecc");
  await assert.rejects(duelLimboMultiplier(seed, client, -1), RangeError);
});
