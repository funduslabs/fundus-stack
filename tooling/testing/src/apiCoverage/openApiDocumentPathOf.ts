import { join } from "node:path";

/**
 * Where a test run keeps the OpenAPI document of the service it tested:
 * `openapi.json` in the coverage folder.
 */
export function openApiDocumentPathOf(coverageDirectory: string): string {
  return join(coverageDirectory, "openapi.json");
}
