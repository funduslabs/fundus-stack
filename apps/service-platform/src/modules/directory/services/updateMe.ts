import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { updateUserPreferences } from "./updateUserPreferences.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUpdateMeRequest } from "../interfaces/IUpdateMeRequest.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { notMeError } from "./notMeError.ts";

/**
 * Changes the language or theme of the user behind the request's
 * credential. The user is selected by the principal alone: the document's
 * `id` must name that same user (`422`), so it never reaches another one.
 * A principal that is no user of the tenant is `404`.
 *
 * @param context - The context of the request.
 * @param input - The `If-Match` header and the validated document.
 * @returns The user as stored, or why the change is refused.
 */
export async function updateMe(
  context: IRequestContext,
  input: IUpdateMeRequest,
): Promise<IResult<IUser, IRequestError>> {
  const principal = context.principal;
  if (principal?.type !== "user") return err(notMeError());
  const document = checkDocumentId({ documentId: input.body.data.id, resourceId: principal.id });
  if (!document.isOk) return document;
  const realm = realmOfPrincipal(context);
  if (!realm.isOk) return realm;
  return runRealmTransaction(context, {
    realm: realm.value,
    work: async (transaction) => {
      const user = await updateUserPreferences(context, {
        transaction,
        userId: principal.id,
        ifMatch: input.headers["if-match"],
        preferences: input.body.data.attributes,
      });
      if (!user.isOk) return user;
      return user.value === undefined ? err(notMeError()) : ok(user.value);
    },
  });
}
