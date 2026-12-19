import { existsSync, readFileSync } from "node:fs";
import { err, type IError, type IResult } from "@fundusstack/core";
import { apiOperationsOf } from "./apiOperationsOf.ts";
import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import type { IOpenApiDocument } from "../interfaces/IOpenApiDocument.ts";
import { openApiDocumentPathOf } from "./openApiDocumentPathOf.ts";

/**
 * The operations of the OpenAPI document the run saved from the service
 * (`saveOpenApiDocument`). `not_found` when the run saved none,
 * `invalid_config` for a document `apiOperationsOf` refuses.
 *
 * @param coverageDirectory - The folder where the test run saved the service's OpenAPI document.
 * @returns The operations, `not_found` or `invalid_config`.
 */
export function readApiOperations(
  coverageDirectory: string,
): IResult<readonly IApiOperation[], IError<"invalid_config" | "not_found">> {
  const file = openApiDocumentPathOf(coverageDirectory);
  if (!existsSync(file)) {
    return err({
      code: "not_found",
      detail: `No OpenAPI document at ${file}: call saveOpenApiDocument once the service runs, before the first request.`,
    });
  }
  return apiOperationsOf(JSON.parse(readFileSync(file, "utf8")) as IOpenApiDocument);
}
