import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import type { IUpdateTourChoiceRequest } from "../interfaces/IUpdateTourChoiceRequest.ts";
import { lockUser } from "../repositories/lockUser.ts";
import { saveTourChoice } from "../repositories/saveTourChoice.ts";
import { notMeError } from "./notMeError.ts";
import { toTourChoiceResource } from "./toTourChoiceResource.ts";

/**
 * Stores whether the user behind the request's credential wants the tour or
 * explores alone. The user is selected by the principal alone: the document's
 * `id` must name that same user (`422`), so it never reaches another one.
 * Whoever is never asked has nothing to answer (`409`).
 *
 * @param context - The context of the request.
 * @param input - The `If-Match` header and the validated document.
 * @returns The user as stored, or why the answer is refused.
 */
export async function updateTourChoice(
  context: IRequestContext,
  input: IUpdateTourChoiceRequest,
): Promise<IResult<IUser, IRequestError>> {
  const principal = context.principal;
  if (principal?.type !== "user") return err(notMeError());
  const document = checkDocumentId({ documentId: input.body.data.id, resourceId: principal.id });
  if (!document.isOk) return document;
  const realm = realmOfPrincipal(context);
  if (!realm.isOk) return realm;
  return runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => answerInTransaction(transaction, principal.id, input),
  });
}

/** Stores a new answer of the locked user with its event; the same answer again changes nothing. */
async function answerInTransaction(
  transaction: ITenantTransaction,
  userId: string,
  input: IUpdateTourChoiceRequest,
): Promise<IResult<IUser, IRequestError>> {
  const { choice } = input.body.data.attributes;
  const user = await lockUser(transaction, { userId });
  if (user === undefined || user.deletedAt !== null) return err(notMeError());
  if (user.tourChoice === null) return err(neverAskedError());
  const fresh = checkIfMatch({
    ifMatch: input.headers["if-match"],
    currentEtag: computeEtag(toTourChoiceResource(user)),
  });
  if (!fresh.isOk) return fresh;
  if (user.tourChoice === choice) return ok(user);
  await saveTourChoice(transaction, { userId, choice });
  // The event only counts answers, so it names nobody: neither its actor nor its data has the id of the user.
  await emitEvent(transaction, {
    type: "platform.tour_choice.updated",
    actor: { type: "system" },
    data: { choice },
  });
  return ok({ ...user, tourChoice: choice });
}

/** The `409` of a user who is never asked, as everyone but the owner of a demo. */
function neverAskedError(): IRequestError {
  return { code: "conflict", detail: "Only the owner of a demo is asked whether they want a tour." };
}
