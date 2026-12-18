import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ApiCall } from "../interfaces/ApiCall.ts";

/**
 * Reads the calls every Cucumber process of the run recorded.
 */
export function readApiCalls(directory: string): readonly ApiCall[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory)
    .filter((file) => file.endsWith(".ndjson"))
    .flatMap((file) => readFileSync(join(directory, file), "utf8").split("\n"))
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line) as ApiCall);
}
