import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../client.js", () => ({
  status: vi.fn().mockResolvedValue({ state: "IDLE" }),
  temps: vi.fn().mockResolvedValue({ nozzleC: 25 }),
  listFiles: vi.fn().mockResolvedValue({ files: ["a.3mf"], entries: [], totalBytes: 0 }),
  amsStatus: vi.fn().mockResolvedValue({ units: [], activeSlot: null }),
  health: vi.fn().mockResolvedValue({ hms: [], printError: null }),
}));

import { status, temps, listFiles, amsStatus, health } from "../../client.js";
import { statusTools } from "../../tools/status.js";

const find = (n: string) => statusTools.find((t: any) => t.name === n)!;

describe("statusTools", () => {
  beforeEach(() => vi.clearAllMocks());

  it("exports 5 tools with unique names", () => {
    expect(statusTools).toHaveLength(5);
    const names = statusTools.map((t: any) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("every tool has description + input schema", () => {
    for (const t of statusTools) {
      expect(t.description).toBeTruthy();
      expect(t.inputSchema).toBeDefined();
    }
  });

  it("bambu_status calls client.status", async () => {
    await find("bambu_status").handler({});
    expect(status).toHaveBeenCalledOnce();
  });

  it("bambu_temps calls client.temps", async () => {
    await find("bambu_temps").handler({});
    expect(temps).toHaveBeenCalledOnce();
  });

  it("bambu_ams calls client.amsStatus", async () => {
    await find("bambu_ams").handler({});
    expect(amsStatus).toHaveBeenCalledOnce();
  });

  it("bambu_hms returns client.health (hms + printError)", async () => {
    expect(await find("bambu_hms").handler({})).toEqual({ hms: [], printError: null });
    expect(health).toHaveBeenCalledOnce();
  });

  it("bambu_list_files defaults dir to '/'", async () => {
    await find("bambu_list_files").handler({});
    expect(listFiles).toHaveBeenCalledWith("/");
  });

  it("bambu_list_files returns the client listing unchanged", async () => {
    const out = await find("bambu_list_files").handler({});
    expect(out).toEqual({ files: ["a.3mf"], entries: [], totalBytes: 0 });
  });

  it("bambu_list_files passes a custom dir", async () => {
    await find("bambu_list_files").handler({ dir: "/cache" });
    expect(listFiles).toHaveBeenCalledWith("/cache");
  });
});
