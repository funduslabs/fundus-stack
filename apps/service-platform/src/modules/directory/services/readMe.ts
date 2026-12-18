import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { User } from "../../../interfaces/User.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads the user behind the request's credential. A principal that is no
 * user of the tenant is `404`.
 */
export async function readMe(context: RequestContext): Promise<User> {
  const principal = context.principal;
  if (principal?.type !== "user")
    throw new FundusError("not_found", "The caller is no user.", { status: 404 });
  const user = await withRealmTransaction(context, {
    realm: orThrowHttpError(realmOfPrincipal(context)),
    work: (transaction) => findUserById(transaction, { userId: principal.id }),
  });
  if (user === undefined) throw new FundusError("not_found", "The caller is no user.", { status: 404 });
  return user;
}
