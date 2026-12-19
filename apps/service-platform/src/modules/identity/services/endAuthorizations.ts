import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IEndAuthorizationsArgs } from "../interfaces/IEndAuthorizationsArgs.ts";
import type { IEndedAuthorizations } from "../interfaces/IEndedAuthorizations.ts";
import { deleteConsents } from "../repositories/deleteConsents.ts";
import { revokeGrantRows } from "../repositories/revokeGrantRows.ts";
import { revokeTokensOfGrants } from "../repositories/revokeTokensOfGrants.ts";

/**
 * Ends authorizations of a user, an application or both in one
 * transaction: deletes the consents, revokes the grants and every token of
 * them, and emits `platform.authorized_application.revoked` per user and
 * application that had a consent.
 *
 * @param input - The transaction, the user and/or application whose authorizations end, the reason and the actor.
 * @returns The deleted consents and the ids of the revoked grants.
 */
export async function endAuthorizations(input: IEndAuthorizationsArgs): Promise<IEndedAuthorizations> {
  const { transaction } = input;
  const at = new Date();
  const subject = {
    ...(input.userId === undefined ? {} : { userId: input.userId }),
    ...(input.applicationId === undefined ? {} : { applicationId: input.applicationId }),
  };
  const consents = await deleteConsents(transaction, subject);
  const grantIds = await revokeGrantRows(transaction, { ...subject, reason: input.reason, at });
  await revokeTokensOfGrants(transaction, { grantIds, at });
  const pairs = new Set(consents.map((consent) => `${consent.userId} ${consent.applicationId}`));
  for (const pair of [...pairs].toSorted()) {
    const [userId, applicationId] = pair.split(" ");
    await emitEvent(transaction, {
      type: "platform.authorized_application.revoked",
      actor: input.actor,
      data: { userId, applicationId, reason: input.reason },
    });
  }
  return { consents, grantIds };
}
