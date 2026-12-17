import { describeOperation } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";
import type { OperationMiddlewareInput } from "./interfaces/OperationMiddlewareInput.ts";
import { rateLimit } from "./rateLimit.ts";
import { requireAuthentication } from "./requireAuthentication.ts";
import { requireOperatorPermission } from "./requireOperatorPermission.ts";
import { servesServers } from "./servesServers.ts";

/**
 * The route middleware every operation of the platform starts with, in the
 * order of ADR G-0013 §2.4: `describeOperation` (operationId and
 * error format, so every later error is written right), `servesServers`
 * (host and tenant, `404`), `requireAuthentication` (`401`) and
 * `rateLimit` (`429`), then, for an operation of `permission: "operator"`,
 * `requireOperatorPermission` (`403`). A creating `POST` appends `idempotency()`; every
 * route ends with `operationResponses(...)`.
 */
export function operationMiddleware(input: OperationMiddlewareInput): Middleware[] {
  return [
    describeOperation({
      operationId: input.operationId,
      ...(input.errorFormat === undefined ? {} : { errorFormat: input.errorFormat }),
    }),
    servesServers(input.servers, {
      beingDeleted: input.servesTenantBeingDeleted === true,
      security: input.security,
    }),
    requireAuthentication(input.security),
    rateLimit({ exemptsGateway: input.exemptsGatewayExchange === true }),
    ...(input.permission === "operator" ? [requireOperatorPermission()] : []),
  ];
}
