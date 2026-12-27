import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import type { IFakeTenant } from "../interfaces/IFakeTenant.ts";
import { authenticateCaller } from "./authenticateCaller.ts";

/**
 * The organisation of a call that only the product's own JWT may make: `403`
 * `forbidden` for a JWT of one of its callers.
 *
 * @param input - The request, whose `Authorization` header is checked, and the shared state.
 * @returns The tenant of the call, or `unauthenticated` or `forbidden`.
 */
export async function authenticateService(input: IFakeRequest): Promise<IResult<IFakeTenant, IFakeError>> {
  const authenticated = await authenticateCaller(input);
  if (!authenticated.isOk) return authenticated;
  const { tenantId, subject } = authenticated.value;
  const tenant = input.state.tenants.get(tenantId);
  if (subject !== undefined || tenant === undefined) {
    return err({ code: "forbidden", detail: "Only the credential of a service confirms a deletion." });
  }
  return ok(tenant);
}
