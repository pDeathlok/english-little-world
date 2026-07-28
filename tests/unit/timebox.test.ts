import { describe, expect, it } from "vitest";
import { getTimeboxPhase } from "../../src/lib/timebox";

describe("timebox", () => {
  it("moves from play to wrap-up to finish", () => {
    const start = 1_000;
    expect(getTimeboxPhase(start, 5, start + 60_000)).toBe("play");
    expect(getTimeboxPhase(start, 5, start + 245_000)).toBe("wrap-up");
    expect(getTimeboxPhase(start, 5, start + 301_000)).toBe("finish");
  });
});
