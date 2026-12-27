import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import type { ISecretIfMatch } from "../interfaces/ISecretIfMatch.ts";
import { lockSecret } from "../repositories/lockSecret.ts";
import { toSecretResource } from "./toSecretResource.ts";

/**
 * Locks a secret for a change and compares it with the version the caller read.
 *
 * @param transaction - The transaction of the change.
 * @param input - The id of the secret and `If-Match`.
 * @returns The secret, `404` when it is gone, or `412` when it changed.
 */
export async function lockCurrentSecret(
  transaction: ITenantTransaction,
  input: ISecretIfMatch,
): Promise<IResult<ISecret, IRequestError>> {
  const secret = await lockSecret(transaction, input);
  if (secret === undefined) return err(notFoundError("The secret"));
  const currentEtag = computeEtag(toSecretResource(secret));
  const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  return fresh.isOk ? ok(secret) : fresh;
}
