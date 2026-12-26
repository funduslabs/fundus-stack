import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IGetDemoModeRequest } from "../interfaces/IGetDemoModeRequest.ts";
import { toDemoModeResource } from "./toDemoModeResource.ts";

/**
 * `GET /organization/demo-mode`: whether the features that are off in demos
 * are off for the tenant of the caller's JWT. Nothing else in the request
 * has a say. Used by the route file
 * `routes/api/platform/v1/organization/demo-mode.get.ts`.
 *
 * @param context - The request context.
 * @param input - The query of the request, which may select sparse fieldsets.
 * @returns `200` with the `demo-modes` resource, or `404` for a caller without a tenant.
 */
export function getDemoModeHandler(
  context: IRequestContext,
  input: IGetDemoModeRequest,
): IResult<IOperationResult, IRequestError> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return ok(
    createResourceResult({
      status: 200,
      resource: toDemoModeResource(tenant.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
