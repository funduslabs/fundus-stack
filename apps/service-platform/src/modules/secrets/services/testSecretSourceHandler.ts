import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { permittedSourceTenantOf } from "./permittedSourceTenantOf.ts";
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
  const tenant = await permittedSourceTenantOf(context);
  if (!tenant.isOk) return tenant;
  const available = await assertFeatureBeforeCall(context, tenant.value.id, "connect_secret_sources");
  if (!available.isOk) return available;
  const source = await readSecretSource(context, { sourceId: input.path.id });
  if (!source.isOk) return source;
  const state = await checkSource(context, tenant.value, source.value);
  return ok(checkedSourceResultOf(200, { source: source.value, state }));
}
