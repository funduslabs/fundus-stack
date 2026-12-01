import type { ApiResponse } from "./ApiResponse.ts";

/**
 * One operation of the service's OpenAPI document, as the coverage gate
 * and the response steps read it from `/_openapi.json`.
 */
export interface ApiOperation {
  /** The `operationId`. */
  readonly operationId: string;
  /** HTTP method, upper case. */
  readonly method: string;
  /** The full path template, e.g. `/api/platform/v1/organization/users/{id}`. */
  readonly path: string;
  /** The documented responses by status as the document lists them (`200`, `4XX`, `default`), `$ref`s resolved. */
  readonly responses: Readonly<Record<string, ApiResponse>>;
}
