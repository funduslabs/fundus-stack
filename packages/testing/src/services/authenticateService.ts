import { err, type IResult, ok } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import type { FakeTenant } from "../interfaces/FakeTenant.ts";
import { authenticateCaller } from "./authenticateCaller.ts";

/**
 * The organisation of a call that only the product's own JWT may make: `403`
 * `forbidden` for a JWT of one of its callers.
 */
export async function authenticateService(input: FakeRequest): Promise<IResult<FakeTenant, FakeError>> {
  const authenticated = await authenticateCaller(input);
  if (!authenticated.isOk) return authenticated;
  const { tenantId, subject } = authenticated.value;
  const tenant = input.state.tenants.get(tenantId);
  if (subject !== undefined || tenant === undefined) {
    return err({ code: "forbidden", detail: "Only the credential of a service confirms a deletion." });
  }
  return ok(tenant);
}
