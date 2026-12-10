import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { bchGamesMinesPositions } from "./mines-v1.ts";

const serverSeed = "ec7d43d29ffd46c3b88c3f555e7c54038ef8ec3b14db3e47acf3d187bd305b8f";
const clientSeed = "vHLQUgbXSPy9sGPJ";

test("BCH.games Mines reproduces the saved seed hash and the three- and twelve-mine boards", async () => {
  assert.equal(await sha256Hex(serverSeed), "dc00c39eb3999514d2715c314f8e54d703278dae0f64669d59f4252f04deb35d");
  assert.deepEqual(await bchGamesMinesPositions(serverSeed, clientSeed, 23, 3), [3, 10, 19]);
  assert.deepEqual(await bchGamesMinesPositions(serverSeed, clientSeed, 71, 12), [1, 2, 5, 7, 9, 11, 12, 13, 18, 19, 21, 23]);
});

test("BCH.games Mines rejects invalid mine counts", async () => {
  for (const count of [0, 1.5, 25]) {
    await assert.rejects(bchGamesMinesPositions(serverSeed, clientSeed, 71, count), RangeError);
  }
});
