import { describeOperation } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";
import type { IOperationMiddlewareArgs } from "../interfaces/IOperationMiddlewareArgs.ts";
import { rateLimit } from "./rateLimit.ts";
import { requireAuthentication } from "./requireAuthentication.ts";
import { requireOperatorPermission } from "./requireOperatorPermission.ts";
import { resolveTenant } from "./resolveTenant.ts";

/**
 * The route middleware every operation of the platform starts with, in this
 * order: `describeOperation` (operationId and
 * error format, so every later error is written right), `resolveTenant`
 * (the tenant: from the JWT, or from the host, `404`), `requireAuthentication` (`401`) and
 * `rateLimit` (`429`), then, for an operation of `permission: "operator"`,
 * `requireOperatorPermission` (`403`). A creating `POST` appends `idempotency()`; every
 * route ends with `operationResponses(...)`.
 *
 * @param input - The operationId, error format, security, permission and tenant handling of the operation.
 * @returns The route middleware in order.
 */
export function operationMiddleware(input: IOperationMiddlewareArgs): Middleware[] {
  return [
    describeOperation({
      operationId: input.operationId,
      ...(input.errorFormat === undefined ? {} : { errorFormat: input.errorFormat }),
    }),
    resolveTenant({ security: input.security, isBeingDeleted: input.shouldServeTenantBeingDeleted === true }),
    requireAuthentication(input.security),
    rateLimit({ shouldExemptGateway: input.shouldExemptGatewayExchange === true }),
    ...(input.permission === "operator" ? [requireOperatorPermission()] : []),
  ];
}
