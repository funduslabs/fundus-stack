import { join } from "node:path";

/**
 * Where a test run keeps the OpenAPI document of the service it tested:
 * `openapi.json` in the coverage folder.
 *
 * @param coverageDirectory - The folder where the run writes its coverage records.
 * @returns The path of the document.
 */
export function openApiDocumentPathOf(coverageDirectory: string): string {
  return join(coverageDirectory, "openapi.json");
}
