import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contractDirectoryOf } from "./contractDirectoryOf.ts";

/**
 * Every record of one kind (`probes` or `events`) the run's processes
 * wrote, in no particular order.
 */
export function readContractRecords<TValue>(coverageDirectory: string, kind: "probes" | "events"): TValue[] {
  const directory = contractDirectoryOf(coverageDirectory);
  if (!existsSync(directory)) return [];
  return readdirSync(directory)
    .filter((file) => file.startsWith(`${kind}-`) && file.endsWith(".ndjson"))
    .flatMap((file) =>
      readFileSync(join(directory, file), "utf8")
        .split("\n")
        .filter((line) => line !== "")
        .map((line) => JSON.parse(line) as TValue),
    );
}
