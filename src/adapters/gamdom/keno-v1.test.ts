import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { gamdomKenoDraw } from "./keno-v1.ts";

const serverSeed = "fcf7b453988d5df47fd6e9ef21e4f2cea80aa2a00a2373a64e3ec8c47c422bad";
const clientSeed = "5zgk66edqtk";

test("Gamdom Keno matches the saved commitment and the ordered draw", async () => {
  assert.equal(await sha256Hex(serverSeed), "1f3a9b10d956868805366f72a58030f78ab2134794cfd6342393075833c34f01");
  assert.deepEqual(await gamdomKenoDraw(serverSeed, clientSeed, 19), [39, 30, 3, 10, 29, 5, 33, 11, 40, 34]);
  assert.deepEqual(await gamdomKenoDraw(serverSeed, clientSeed, 1), [28, 24, 34, 16, 38, 21, 31, 20, 14, 7]);
});
