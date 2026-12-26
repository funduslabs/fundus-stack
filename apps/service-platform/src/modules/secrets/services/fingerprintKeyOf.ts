import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { hmacKeyOf } from "./hmacKeyOf.ts";

/**
 * The key for the fingerprint of a request with an `Idempotency-Key` whose
 * body carries a value: the store of the fingerprints must not hold a plain
 * hash of it.
 *
 * @param context - The context of the request.
 * @returns The HMAC key of its tenant, or why it cannot be read.
 */
export async function fingerprintKeyOf(context: IRequestContext): Promise<IResult<string, IRequestError>> {
  const tenant = requestTenantOf(context);
  return tenant.isOk ? hmacKeyOf(context, tenant.value.id) : tenant;
}
