import test from "node:test"
import assert from "node:assert/strict"
import { batchAt, batchSize } from "../src/components/batchModel.js"

test("the same twelve clips take 12, 6, or 3 seconds at the three settings", () => {
  for (const [workers, duration] of [[1, 12], [2, 6], [4, 3]]) {
    for (let time = 0; time <= duration; time++) {
      const batch = batchAt(time, workers)
      assert.equal(batch.duration, duration)
      assert.equal(batch.finished, workers * time)
      assert.equal(batch.active, time === duration ? 0 : workers)
      assert.equal(batch.waiting + batch.active + batch.finished, batchSize)
    }
  }
})

test("changing the number of simultaneous clips never adds work past the end", () => {
  const batch = batchAt(8, 4)
  assert.equal(batch.waiting, 0)
  assert.equal(batch.active, 0)
  assert.equal(batch.finished, batchSize)
})
