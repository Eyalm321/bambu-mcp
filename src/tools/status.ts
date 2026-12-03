import { z } from "zod";
import { status, temps, listFiles, amsStatus, health } from "../client.js";

export const statusTools = [
  {
    name: "bambu_status",
    description:
      "Current printer state: gcode_state (IDLE/RUNNING/PAUSE/FINISH/FAILED), print progress percent, remaining minutes, current/total layers, the running job name, sdcard.state (present/absent/abnormal/readonly/unknown, raw values beside it), and storage: free/total KB for the SD card and internal storage when the firmware reports them (device.cam), else null. Forces a fresh MQTT pushall.",
    inputSchema: z.object({}),
    handler: async () => {
      return status();
    },
  },
  {
    name: "bambu_temps",
    description:
      "Current and target temperatures in Celsius for nozzle, bed, and chamber.",
    inputSchema: z.object({}),
    handler: async () => {
      return temps();
    },
  },
  {
    name: "bambu_ams",
    description:
      "AMS state: each unit's humidity + temperature and every slot's filament type, color (hex), nozzle-temp range, and which slot is currently loaded. Slot numbers feed bambu_print_file's amsMapping.",
    inputSchema: z.object({}),
    handler: async () => {
      return amsStatus();
    },
  },
  {
    name: "bambu_hms",
    description:
      "Active HMS (Health Management System) entries, decoded to human-readable messages, plus printError: the current job's print_error code decoded the same way (e.g. 0300-400C \"The task was canceled.\"), null when there is none. Empty hms and null printError mean no faults/warnings.",
    inputSchema: z.object({}),
    handler: async () => {
      return health();
    },
  },
  {
    name: "bambu_list_files",
    description:
      "List files on the printer's FTPS storage. Defaults to the cache root where uploads land. Returns files (names), entries (name, bytes, modified, dir) and totalBytes (sum of file sizes in that directory). This tool does not report free space; bambu_status storage does when the firmware sends it.",
    inputSchema: z.object({
      dir: z
        .string()
        .optional()
        .describe("Absolute directory on the printer (default '/')"),
    }),
    handler: async (args: { dir?: string }) => {
      return listFiles(args.dir ?? "/");
    },
  },
];
