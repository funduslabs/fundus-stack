import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { IApiCall } from "../interfaces/IApiCall.ts";

/**
 * Reads the calls every Cucumber process of the run recorded.
 */
export function readApiCalls(directory: string): readonly IApiCall[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory)
    .filter((file) => file.endsWith(".ndjson"))
    .flatMap((file) => readFileSync(join(directory, file), "utf8").split("\n"))
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line) as IApiCall);
}
