import { hasResourcePermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { TokenAction } from "../interfaces/TokenAction.ts";
import type { TokenHolderActionInput } from "../interfaces/TokenHolderActionInput.ts";

/** The SpiceDB permission on a user each action on its personal access tokens needs. */
const USER_PERMISSIONS: Readonly<Record<TokenAction, string>> = {
  create: "create_personal_access_token",
  view: "view_credentials",
  manage: "manage_credentials",
};

/**
 * Whether the request's principal may act on the tokens of a holder: on a
 * user's, the user itself creates (with
 * `platform.create_personal_access_token`) and the user or an admin lists
 * and revokes; on a service account's, `service_account#manage`
 * (`platform.manage_service_accounts`) does everything.
 */
export function holderAllows(context: RequestContext, input: TokenHolderActionInput): Promise<boolean> {
  const { holder } = input;
  return hasResourcePermission(context, {
    resource: { type: holder.type, id: holder.id },
    permission: holder.type === "user" ? USER_PERMISSIONS[input.action] : "manage",
  });
}
