import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { notMeError } from "./notMeError.ts";

/**
 * Reads the user behind the request's credential. A principal that is no
 * user of the tenant is `404`.
 *
 * @param context - The context of the request.
 * @returns The user, or why there is none.
 */
export async function readMe(context: IRequestContext): Promise<IResult<IUser, IRequestError>> {
  const principal = context.principal;
  if (principal?.type !== "user") return err(notMeError());
  const realm = realmOfPrincipal(context);
  if (!realm.isOk) return realm;
  return runRealmTransaction(context, {
    realm: realm.value,
    work: async (transaction) => {
      const user = await findUserById(transaction, { userId: principal.id });
      return user === undefined ? err(notMeError()) : ok(user);
    },
  });
}
