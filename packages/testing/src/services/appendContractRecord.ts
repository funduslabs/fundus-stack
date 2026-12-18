import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { contractDirectoryOf } from "./contractDirectoryOf.ts";
import type { ContractRecordInput } from "../interfaces/ContractRecordInput.ts";

/**
 * Appends one record to this process's file of its kind (`probes` or
 * `events`), so parallel Cucumber workers do not write the same file.
 */
export function appendContractRecord(input: ContractRecordInput): void {
  const directory = contractDirectoryOf(input.coverageDirectory);
  mkdirSync(directory, { recursive: true });
  appendFileSync(join(directory, `${input.kind}-${process.pid}.ndjson`), `${JSON.stringify(input.record)}\n`);
}
