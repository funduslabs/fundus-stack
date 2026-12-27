import type { IErrorFormat } from "@fundusstack/server-sdk/http";
import type { ISecurityScheme } from "./ISecurityScheme.ts";

/**
 * What a route states next to its `defineRouteMeta` (maintained twice by
 * decision) for {@link operationMiddleware}.
 */
export interface IOperationMiddlewareArgs {
  /** The `operationId` of `defineRouteMeta`. */
  readonly operationId: string;
  /**
   * The operation also serves a tenant while it is being deleted: only for
   * what the services need to confirm the deletion.
   */
  readonly shouldServeTenantBeingDeleted?: boolean;
  /** `security` of `defineRouteMeta` as alternatives of scheme names; `[]` for a public operation. */
  readonly security: readonly (readonly ISecurityScheme[])[];
  /**
   * `x-fundus-permission` of `defineRouteMeta` when it is a permission on the
   * installation: `operator`, or `demos`, which also makes the operation
   * exist only at the internal address and only for the service of
   * `platform.demos.service`.
   */
  readonly permission?: "operator" | "demos";
  /** How errors are written, when not as JSON:API in `application/vnd.api+json` (OAuth, `application/json`, HTML). */
  readonly errorFormat?: IErrorFormat;
  /** How many bytes the request body may have; 1 MiB when omitted. */
  readonly maxBodyBytes?: number;
}
