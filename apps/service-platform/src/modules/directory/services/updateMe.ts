import { FundusError } from "@fundusstack/core";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { updateUserPreferences } from "./updateUserPreferences.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UpdateMeRequest } from "../interfaces/UpdateMeRequest.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Changes the language or theme of the user behind the request's
 * credential. The user is selected by the principal alone: the document's
 * `id` must name that same user (`422`), so it never reaches another one.
 * A principal that is no user of the tenant is `404`.
 */
export async function updateMe(context: RequestContext, input: UpdateMeRequest): Promise<User> {
  const principal = context.principal;
  if (principal?.type !== "user")
    throw new FundusError("not_found", "The caller is no user.", { status: 404 });
  assertDocumentId({ documentId: input.body.data.id, resourceId: principal.id });
  const user = await withRealmTransaction(context, {
    realm: orThrowHttpError(realmOfPrincipal(context)),
    work: (transaction) =>
      updateUserPreferences(context, {
        transaction,
        userId: principal.id,
        ifMatch: input.headers["if-match"],
        preferences: input.body.data.attributes,
      }),
  });
  if (user === undefined) throw new FundusError("not_found", "The caller is no user.", { status: 404 });
  return user;
}
