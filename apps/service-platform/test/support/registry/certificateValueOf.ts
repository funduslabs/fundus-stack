import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** The folder of the certificates of the customer service features. */
const FIXTURES = fileURLToPath(new URL("../../fixtures/customer-services/", import.meta.url));

/**
 * A certificate of `test/fixtures/customer-services/` as it goes into a JSON
 * string of a request body: the PEM with its line breaks as `\n`.
 */
export function certificateValueOf(file: string): string {
  return JSON.stringify(readFileSync(`${FIXTURES}${file}`, "utf8")).slice(1, -1);
}
