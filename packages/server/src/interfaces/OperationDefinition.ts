import type { z } from "zod";
import type { HttpMethod } from "./HttpMethod.ts";
import type { RequestBodyDefinition } from "./RequestBodyDefinition.ts";
import type { ResponseDefinition } from "./ResponseDefinition.ts";

/**
 * One entry of a generated route table (`operations`, see
 * `generateContract`).
 */
export interface OperationDefinition {
  /** The `operationId`, also the key of the entry. */
  readonly operationId: string;
  /** The HTTP method. */
  readonly method: HttpMethod;
  /** The path template relative to the server URL, e.g. `/organization/users/{id}`. */
  readonly path: string;
  /** The server URLs the operation is served under, with `{tenantHost}` or `{baseHost}` variables. */
  readonly servers: readonly string[];
  /** The OpenAPI tags; the first one names the feature folder. */
  readonly tags: readonly string[];
  /** What the caller needs (`x-fundus-permission`): a permission id, `member`, an object permission or a principal rule. */
  readonly permission: string;
  /** The `FundusEvent` types the operation emits (`x-fundus-events`). */
  readonly events: readonly string[];
  /** Security alternatives, each a list of security scheme names that must all be present; empty means public. */
  readonly security: readonly (readonly string[])[];
  /** The zod schema of the path parameters. */
  readonly pathParameters?: z.ZodType;
  /** The zod schema of the query parameters. */
  readonly queryParameters?: z.ZodType;
  /** The zod schema of the request headers the document lists, keyed by lower-case name. */
  readonly headerParameters?: z.ZodType;
  /** The request body, when the operation takes one. */
  readonly requestBody?: RequestBodyDefinition;
  /** The documented responses, keyed by status code. */
  readonly responses: Readonly<Record<string, ResponseDefinition>>;
}
