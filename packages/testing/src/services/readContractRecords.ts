import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contractDirectoryOf } from "./contractDirectoryOf.ts";

/**
 * Every record of one kind (`probes`) the run's processes
 * wrote, in no particular order.
 *
 * @param coverageDirectory - The run's coverage folder, whose contract folder holds the records.
 * @param kind - The kind of record, the prefix of its `.ndjson` files.
 * @returns The parsed records; none when nothing was written.
 */
export function readContractRecords<TValue>(coverageDirectory: string, kind: "probes"): TValue[] {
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
