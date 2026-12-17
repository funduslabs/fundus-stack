import { FundusError } from "@fundusstack/core";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { hasResourcePermission } from "../../../shared/authorization/hasResourcePermission.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ServiceAccountIdInput } from "../interfaces/ServiceAccountIdInput.ts";

/**
 * Checks that the caller may let a service account deliver the events of a
 * customer service: it needs `platform.manage_service_accounts` (else `403`),
 * and the account must be one of the organization, which its `manage` in
 * SpiceDB says (else `422`).
 */
export async function assertCustomerServiceAccount(
  context: RequestContext,
  input: ServiceAccountIdInput,
): Promise<void> {
  await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  const resource = { type: "service_account", id: input.serviceAccountId };
  if (await hasResourcePermission(context, { resource, permission: "manage" })) return;
  throw new FundusError("validation_failed", "The organization has no such service account.", {
    status: 422,
    details: { source: { pointer: "/data/relationships/serviceAccount" } },
  });
}
