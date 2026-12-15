import { readFileSync } from "node:fs";

/** The log entries in a service's log file: its lines that are JSON objects. */
export function readLogEntries(logFile: string): Readonly<Record<string, unknown>>[] {
  return readFileSync(logFile, "utf8")
    .split("\n")
    .filter((line) => line.startsWith("{"))
    .map((line) => JSON.parse(line) as Readonly<Record<string, unknown>>);
}
