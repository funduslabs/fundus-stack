import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ITestSecretSourceRequest } from "../interfaces/ITestSecretSourceRequest.ts";
import { checkedSourceResultOf } from "./checkedSourceResultOf.ts";
import { checkSource } from "./checkSource.ts";
import { readSecretSource } from "./readSecretSource.ts";

/**
 * `testSecretSource`: asks a source for its status.
 *
 * @param context - The context of the request.
 * @param input - The validated path.
 * @returns `200` with the source and what it answered, also when it is not usable.
 */
export async function testSecretSourceHandler(
  context: IRequestContext,
  input: ITestSecretSourceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const source = await readSecretSource(context, { sourceId: input.path.id });
  if (!source.isOk) return source;
  const state = await checkSource(context, tenant.value, source.value);
  return ok(checkedSourceResultOf(200, { source: source.value, state }));
}
