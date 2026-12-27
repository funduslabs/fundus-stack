import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAssertCustomerServiceAccountArgs } from "../interfaces/IAssertCustomerServiceAccountArgs.ts";

/**
 * Checks that the caller may let a service account deliver the events of a
 * customer service: it needs `platform.manage_service_accounts` (else `403`),
 * and the account must be one of the organization, which its `manage` in
 * SpiceDB says (else `422`).
 *
 * @param context - The request context.
 * @param input - The service account.
 * @returns Nothing, or why the account cannot be used.
 */
export async function assertCustomerServiceAccount(
  context: IRequestContext,
  input: IAssertCustomerServiceAccountArgs,
): Promise<IResult<void, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  if (!permitted.isOk) return permitted;
  const resource = { type: "service_account", id: input.serviceAccountId };
  const managed = await hasResourcePermission(context, { resource, permission: "manage" });
  if (!managed.isOk) return managed;
  if (managed.value) return ok(undefined);
  return err({
    code: "validation_failed",
    detail: "The organization has no such service account.",
    source: { pointer: "/data/relationships/serviceAccount" },
  });
}
