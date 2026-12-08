import { describe, it, expect } from "vitest";
import { hmsMessage, formatHmsCode, HMS_WIKI, formatPrintError, printErrorMessage } from "../hms.js";

describe("print_error codes", () => {
  it("formats the MQTT integer and hex text as XXXX-XXXX", () => {
    expect(formatPrintError(0x0300400c)).toBe("0300-400C");
    expect(formatPrintError(50348044)).toBe("0300-400C");
    expect(formatPrintError("0300400c")).toBe("0300-400C");
    expect(formatPrintError("0300-400C")).toBe("0300-400C");
  });

  it("names 0300-400C (seen in sdguard's prep failure)", () => {
    const r = printErrorMessage(0x0300400c);
    expect(r).toEqual({ code: "0300-400C", message: "The task was canceled.", known: true });
  });

  it("uses the model's own wording when Bambu has one", () => {
    expect(printErrorMessage("0500400E", "h3c").message).toBe("Job was cancelled.");
    expect(printErrorMessage("0500400E", "P2S").message).toBe("Printing was cancelled.");
  });

  it("says plainly when a code is in no table, with the wiki link", () => {
    const r = printErrorMessage(0xfffffff0);
    expect(r.known).toBe(false);
    expect(r.code).toBe("FFFF-FFF0");
    expect(r.message).toContain(HMS_WIKI);
  });
});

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
