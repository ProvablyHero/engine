import assert from "node:assert/strict";
import { test } from "node:test";
import { degenKenoDraw, type DegenKenoPool } from "./keno-v1.ts";

test("Degen Keno reproduces sorted draws for the 40- and 80-number pools", async () => {
  const server = "c52454814ab23409c409730e625f970bdf252a4f60fbb53cb9c7bb28bd10852e";
  const client = "39A2DD2A4CF060FD";
  assert.deepEqual(await degenKenoDraw(server, client, 33, 40), [2, 11, 12, 13, 17, 18, 19, 20, 21, 40]);
  assert.deepEqual(await degenKenoDraw(server, client, 7, 80), [1, 19, 26, 34, 35, 51, 52, 55, 63, 76]);
  await assert.rejects(degenKenoDraw(server, client, 33, 41 as DegenKenoPool), RangeError);
});
