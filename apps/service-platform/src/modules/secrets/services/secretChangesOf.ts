import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import type { ISecretChanges } from "../interfaces/ISecretChanges.ts";
import type { IUpdateSecretArgs } from "../interfaces/IUpdateSecretArgs.ts";
import { readSealingKeys } from "./readSealingKeys.ts";
import { sealValue } from "./sealValue.ts";

/**
 * What an update changes: the encrypted new value, always a new version
 * even when it equals the old one, and the description when it differs.
 *
 * @param context - The context of the request.
 * @param secret - The secret as read.
 * @param input - The requested changes.
 * @returns The changes of the row, or why a key cannot be read.
 */
export async function secretChangesOf(
  context: IRequestContext,
  secret: ISecret,
  input: IUpdateSecretArgs,
): Promise<IResult<ISecretChanges, IRequestError>> {
  const { value, description } = input;
  const described = description === undefined || description === secret.description ? {} : { description };
  if (value === undefined) return ok(described);
  const { tenantId, folderId, id: secretId } = secret;
  const keys = await readSealingKeys(context, tenantId);
  if (!keys.isOk) return keys;
  const sealed = sealValue(keys.value, { place: { tenantId, folderId, secretId }, plaintext: value });
  return sealed.isOk ? ok({ ...sealed.value, ...described }) : sealed;
}
