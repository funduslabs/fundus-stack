import { existsSync, readFileSync } from "node:fs";
import { apiOperationsOf } from "./apiOperationsOf.ts";
import type { ApiOperation } from "./interfaces/ApiOperation.ts";
import type { OpenApiDocument } from "./interfaces/OpenApiDocument.ts";
import { openApiDocumentPathOf } from "./openApiDocumentPathOf.ts";

/**
 * The operations of the OpenAPI document the run saved from the service
 * (`saveOpenApiDocument`). Throws when the run saved none.
 */
export function readApiOperations(coverageDirectory: string): readonly ApiOperation[] {
  const file = openApiDocumentPathOf(coverageDirectory);
  if (!existsSync(file)) {
    throw new Error(
      `No OpenAPI document at ${file}: call saveOpenApiDocument once the service runs, before the first request.`,
    );
  }
  return apiOperationsOf(JSON.parse(readFileSync(file, "utf8")) as OpenApiDocument);
}
