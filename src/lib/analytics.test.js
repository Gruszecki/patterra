import { expect, mock, test } from "bun:test";

mock.module("./analytics.functions", () => ({
  trackUsageEvents: async () => ({ ok: true }),
}));

const { USAGE_EVENTS } = await import("./analytics");

test("Preview statistics allow openings but no Preview interaction events", () => {
  expect(USAGE_EVENTS.filter((event) => event.startsWith("preview_"))).toEqual([
    "preview_open",
  ]);
});