import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256Hex } from "../../core/crypto.ts";
import { degenMinesPositions } from "./mines-v1.ts";

test("Degen Mines reproduces the bet-detail layout from the disclosed seed", async () => {
  const serverSeed = "e15d62be3c321c2f71061fa3467c8613e0886cf381b7bcb461e146df443ca4e7";
  const clientSeed = "2F2F753D91917D15";
  assert.equal(await sha256Hex(serverSeed), "8cb2308315bf44913629330afb14965f9a883e0d3db4c58d7619d7c75db79997");
  assert.deepEqual(await degenMinesPositions(serverSeed, clientSeed, 16, 10), [1, 6, 7, 8, 10, 12, 13, 18, 22, 23]);
  assert.equal((await degenMinesPositions(serverSeed, clientSeed, 15, 24)).length, 24);
  await assert.rejects(degenMinesPositions(serverSeed, clientSeed, 16, 25), RangeError);
});
