import { formatSecretUri } from "@fundusstack/secrets";
import type { IBoundSecretAnswerOfArgs } from "../interfaces/IBoundSecretAnswerOfArgs.ts";
import type { ISecretAnswer } from "../interfaces/ISecretAnswer.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";
import { decryptValue } from "./decryptValue.ts";
import { refusedSecretAnswerOf } from "./refusedSecretAnswerOf.ts";

/**
 * The value of a secret bound to the service, for one of its questions.
 *
 * @param question - What the service asked for.
 * @param input - The secret, its tenant and the key ring.
 * @returns The answer; an error when the stored value cannot be decrypted, which fails no other answer.
 */
export function boundSecretAnswerOf(
  question: ISecretQuestion,
  input: IBoundSecretAnswerOfArgs,
): ISecretAnswer {
  const { secret, tenantId, keyRing } = input;
  const { folderId, secretId } = secret;
  const value = decryptValue({ keyRing, place: { tenantId, folderId, secretId }, encrypted: secret });
  if (!value.isOk) {
    return refusedSecretAnswerOf(question, "secret_decryption_failed", "The secret cannot be decrypted.");
  }
  return {
    reference: formatSecretUri({ folder: secret.folderPath, name: secret.name }),
    ...("declaredName" in question ? { declaredName: question.declaredName } : {}),
    value: value.value,
    version: String(secret.version),
  };
}
