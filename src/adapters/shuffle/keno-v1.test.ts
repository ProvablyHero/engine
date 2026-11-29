import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { shuffleKenoDraw } from "./keno-v1.ts";

test("Shuffle Keno reproduces the captured ordered draw and the full commitment", async () => {
  const seed = "2c01d204bf7066d19d7ec3d3246ab946369e1b73b6e7f50050438b29515ba094";
  assert.equal(await sha256Hex(seed), "afb8514726545700a79f70d20e1c70500f2e36ba8881e63b5f2cbe0dad780350");
  assert.deepEqual(await shuffleKenoDraw(seed, "75ni2rjmtb", 18), [31, 39, 8, 27, 22, 38, 28, 11, 26, 23]);
});
