import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import type { ISecretSourceIfMatch } from "../interfaces/ISecretSourceIfMatch.ts";
import { lockSecretSource } from "../repositories/lockSecretSource.ts";
import { toSecretSourceResource } from "./toSecretSourceResource.ts";

/**
 * Locks a source for a change and compares it with the version the caller read.
 *
 * @param transaction - The transaction of the change.
 * @param input - The id of the source and `If-Match`.
 * @returns The source, `404` when it is gone, or `412` when it changed.
 */
export async function lockCurrentSource(
  transaction: ITenantTransaction,
  input: ISecretSourceIfMatch,
): Promise<IResult<ISecretSource, IRequestError>> {
  const source = await lockSecretSource(transaction, input);
  if (source === undefined) return err(notFoundError("The secret source"));
  const currentEtag = computeEtag(toSecretSourceResource(source));
  const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  return fresh.isOk ? ok(source) : fresh;
}
