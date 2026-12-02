import { describe, it, expect } from "vitest";
import { hmsMessage, formatHmsCode, HMS_WIKI } from "../hms.js";

describe("formatHmsCode", () => {
  it("upper-cases and groups 16 hex digits", () => {
    expect(formatHmsCode("0c00010000010001")).toBe("0C00-0100-0001-0001");
    expect(formatHmsCode("0c00-0100-0001-0001")).toBe("0C00-0100-0001-0001");
  });
});

describe("hmsMessage", () => {
  // #35: P2S paused with this code; bambu-js answered "Unknown error."
  it("names 0500-0100-0003-0015 (internal storage low for timelapse)", () => {
    const r = hmsMessage("0500-0100-0003-0015");
    expect(r.known).toBe(true);
    expect(r.code).toBe("0500-0100-0003-0015");
    expect(r.message).toMatch(/internal storage is low/i);
    expect(r.message).toMatch(/timelapse/i);
  });

  it("finds codes with hex letters, given in lower case", () => {
    const r = hmsMessage("0c00-0100-0001-0001");
    expect(r.known).toBe(true);
    expect(r.code).toBe("0C00-0100-0001-0001");
    expect(r.message).not.toBe("Unknown error.");
  });

  it("uses the model's own wording when Bambu has one", () => {
    expect(hmsMessage("0500-0100-0003-0004", "p2s").message).toMatch(/USB/);
    expect(hmsMessage("0500-0100-0003-0004").message).toMatch(/MicroSD/i);
  });

  it("ignores case, spaces and dashes in the model name", () => {
    expect(hmsMessage("0500-0100-0003-0004", "p-2 s").message).toMatch(/USB/);
  });

  it("falls back to the generic text for a model with no own wording", () => {
    expect(hmsMessage("0500-0100-0003-0015", "X9Z").message).toMatch(/internal storage is low/i);
  });

  it("says plainly when a code is in no table, with the wiki link", () => {
    const r = hmsMessage("FFFF-FFFF-FFFF-FFFF");
    expect(r.known).toBe(false);
    expect(r.message).not.toMatch(/Unknown error/);
    expect(r.message).toContain("FFFF-FFFF-FFFF-FFFF");
    expect(r.message).toContain(HMS_WIKI);
  });
});
