import { describe, expect, it, vi } from "vitest";
import { registerPwa } from "../../src/app/pwa";

describe("PWA registration", () => {
  it("reports its disabled state outside production without rejecting", async () => {
    const onStateChange = vi.fn();

    const state = await registerPwa({ onStateChange });

    expect(state).toEqual({ status: "disabled" });
    expect(onStateChange).toHaveBeenCalledWith({ status: "disabled" });
  });
});
