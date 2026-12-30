import type { IPlatformClient } from "@fundusstack/platform-sdk";
import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IServiceAccountAccessInput } from "../interfaces/IServiceAccountAccessInput.ts";
import type { IServiceAccountAccessRefusal } from "../interfaces/IServiceAccountAccessRefusal.ts";

/**
 * Gives a service account that was just created its roles and permissions. The account exists by then, so a
 * refusal does not reject: the permissions are given also when the roles were refused.
 *
 * @param client The client of the platform.
 * @param input The account, the roles and the permissions; nothing is sent for an empty list.
 * @returns What the account did not get, and why.
 */
export async function giveServiceAccountAccess(
  client: Pick<IPlatformClient, "serviceAccounts">,
  { serviceAccountId, roleIds, permissionIds }: IServiceAccountAccessInput,
): Promise<readonly IServiceAccountAccessRefusal[]> {
  const refusals: IServiceAccountAccessRefusal[] = [];
  if (roleIds.length > 0) {
    const given = await client.serviceAccounts.addRoles({ serviceAccountId, ids: roleIds });
    if (!given.isOk) {
      refusals.push({ kind: "roles", error: new FundusError(given.error.code, given.error.detail) });
    }
  }
  if (permissionIds.length > 0) {
    const given = await client.serviceAccounts.addPermissions({ serviceAccountId, ids: permissionIds });
    if (!given.isOk) {
      refusals.push({ kind: "permissions", error: new FundusError(given.error.code, given.error.detail) });
    }
  }
  return refusals;
}
