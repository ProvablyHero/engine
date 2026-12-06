import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { gamdomMinesPositions } from "./mines-v1.ts";

const serverSeed = "2c18bb3638cafba35c9f5beb4960b07546d7838d366cf9e8bb327d5fb8fe2986";
const clientSeed = "h9x6mlxytyi";

test("Gamdom Mines reproduces disclosed board positions in draw order", async () => {
  assert.equal(await sha256Hex(serverSeed), "23ab2874c30fc097a2421633dbe1f2f33297d6dcf8d4765377e579f5174a0307");
  assert.deepEqual(await gamdomMinesPositions(serverSeed, clientSeed, 20, 7), [0, 16, 7, 14, 22, 24, 2]);
  assert.deepEqual(await gamdomMinesPositions(serverSeed, clientSeed, 1, 1), [6]);
  assert.deepEqual(await gamdomMinesPositions(serverSeed, clientSeed, 5, 24),
    [10, 22, 21, 6, 14, 19, 2, 20, 17, 8, 9, 12, 11, 24, 15, 13, 0, 23, 16, 18, 4, 7, 3, 5]);
});

test("Gamdom Mines rejects invalid seeds, nonces and mine counts", async () => {
  await assert.rejects(gamdomMinesPositions("example", clientSeed, 20, 7), TypeError);
  await assert.rejects(gamdomMinesPositions(serverSeed, clientSeed, -1, 7), RangeError);
  await assert.rejects(gamdomMinesPositions(serverSeed, clientSeed, 20, 0), RangeError);
  await assert.rejects(gamdomMinesPositions(serverSeed, clientSeed, 20, 25), RangeError);
});
