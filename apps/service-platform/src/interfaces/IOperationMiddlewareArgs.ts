import type { IErrorFormat } from "@fundusstack/server";
import type { ISecurityScheme } from "./ISecurityScheme.ts";

/**
 * What a route states next to its `defineRouteMeta` (maintained twice by
 * decision, ADR G-0013 §1.4) for {@link operationMiddleware}.
 */
export interface IOperationMiddlewareArgs {
  /** The `operationId` of `defineRouteMeta`. */
  readonly operationId: string;
  /**
   * The operation also serves a tenant while it is being deleted: only for
   * what the services need to confirm the deletion.
   */
  readonly shouldServeTenantBeingDeleted?: boolean;
  /**
   * The token endpoint: a token exchange of `service-gateway` itself (its
   * client certificate and `X-Fundus-Admission: 1`, which it removes from
   * the requests of clients) is not counted against the client's rate limit,
   * as the request it is made for is.
   */
  readonly shouldExemptGatewayExchange?: boolean;
  /** `security` of `defineRouteMeta` as alternatives of scheme names; `[]` for a public operation. */
  readonly security: readonly (readonly ISecurityScheme[])[];
  /** `x-fundus-permission` of `defineRouteMeta` when it is `operator`: the principal must hold the permission `operator` on the installation. */
  readonly permission?: "operator";
  /** How errors are written, when not as JSON:API in `application/vnd.api+json` (OAuth, `application/json`, HTML). */
  readonly errorFormat?: IErrorFormat;
}
