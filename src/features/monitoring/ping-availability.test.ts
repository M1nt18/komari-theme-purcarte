import assert from "node:assert/strict";
import { test } from "node:test";
import { pingAvailability } from "./ping-availability.ts";

test("native probe totals preserve coverage when the 24-hour chart is downsampled", () => {
  const report = {
    start: "2026-11-29T02:00:00Z",
    end: "2026-11-30T02:00:00Z",
    stats: [{ task_id: "1", total: 1443, loss: 0.42 }, { task_id: "2", total: 1080, loss: 3 }],
  };
  assert.deepEqual(pingAvailability(report, 1, 60), { loss: 0.42, missing: 0 });
  assert.deepEqual(pingAvailability(report, 2, 60), { loss: 3, missing: 25 });
  assert.deepEqual(pingAvailability(report, 3, 60), { loss: null, missing: 100 });
});
