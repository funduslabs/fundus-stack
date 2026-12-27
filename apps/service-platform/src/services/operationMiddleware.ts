import { describeOperation } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import type { IOperationMiddlewareArgs } from "../interfaces/IOperationMiddlewareArgs.ts";
import { requireAuthentication } from "./requireAuthentication.ts";
import { requireDemosAddress } from "./requireDemosAddress.ts";
import { requireInstallationPermission } from "./requireInstallationPermission.ts";
import { resolveTenant } from "./resolveTenant.ts";

/** The permission on the installation in SpiceDB by the value of `x-fundus-permission`. */
const PERMISSIONS = { operator: "operator", demos: "manage_demos" } as const;

/**
 * The route middleware every operation of the platform starts with, in this
 * order: `describeOperation` (operationId and
 * error format, so every later error is written right), `resolveTenant`
 * (the tenant: from the JWT, or from the host, `404`) and `requireAuthentication` (`401`),
 * then, for an operation of `permission` `operator` or `demos`, `requireInstallationPermission` (`403`).
 * An operation of `permission: "demos"` is `404` everywhere but at the internal
 * address, before any of it (`requireDemosAddress`).
 * A creating `POST` appends `idempotency()`; every route ends with
 * `operationResponses(...)`. Rate limits are counted by `service-gateway`
 * before the request gets here.
 *
 * @param input - The operationId, error format, body limit, security, permission and tenant handling of the operation.
 * @returns The route middleware in order.
 */
export function operationMiddleware(input: IOperationMiddlewareArgs): Middleware[] {
  const { permission } = input;
  return [
    describeOperation({
      operationId: input.operationId,
      ...(input.errorFormat === undefined ? {} : { errorFormat: input.errorFormat }),
      ...(input.maxBodyBytes === undefined ? {} : { maxBodyBytes: input.maxBodyBytes }),
    }),
    ...(permission === "demos" ? [requireDemosAddress()] : []),
    resolveTenant({
      security: input.security,
      isBeingDeleted: input.shouldServeTenantBeingDeleted === true,
      isForDemos: permission === "demos",
    }),
    requireAuthentication(input.security),
    ...(permission === undefined ? [] : [requireInstallationPermission(PERMISSIONS[permission])]),
  ];
}
