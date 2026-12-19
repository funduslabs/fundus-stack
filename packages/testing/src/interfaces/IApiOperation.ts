import type { IApiResponse } from "./IApiResponse.ts";

/**
 * One operation of the service's OpenAPI document, as the coverage gate
 * and the response steps read it from `/_openapi.json`.
 */
export interface IApiOperation {
  /** The `operationId`. */
  readonly operationId: string;
  /** HTTP method, upper case. */
  readonly method: string;
  /** The full path template, e.g. `/api/platform/v1/organization/users/{id}`. */
  readonly path: string;
  /** The documented responses by status as the document lists them (`200`, `4XX`, `default`), `$ref`s resolved. */
  readonly responses: Readonly<Record<string, IApiResponse>>;
  /** The scheme names of each alternative of the effective `security`; empty when credentials are not required. */
  readonly security: readonly (readonly string[])[];
  /** The URLs of the operation's own `servers`, e.g. `https://{tenantHost}`; empty when it names none. */
  readonly servers: readonly string[];
  /** The event types of `x-fundus-events`; `undefined` when the operation does not declare them. */
  readonly events?: readonly string[];
}
