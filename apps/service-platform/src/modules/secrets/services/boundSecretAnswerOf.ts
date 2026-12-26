import { formatSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { IBoundSecretAnswerOfArgs } from "../interfaces/IBoundSecretAnswerOfArgs.ts";
import type { ISecretAnswer } from "../interfaces/ISecretAnswer.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";
import { decryptValue } from "./decryptValue.ts";
import { refusedSecretAnswerOf } from "./refusedSecretAnswerOf.ts";

/**
 * The value of a secret bound to the service, for one of its questions: the
 * stored one, or what its source answered.
 *
 * @param question - What the service asked for.
 * @param input - The secret, its tenant, the key ring and the answer of the source.
 * @returns The answer; an error for this secret alone when it has no value now.
 */
export function boundSecretAnswerOf(
  question: ISecretQuestion,
  input: IBoundSecretAnswerOfArgs,
): ISecretAnswer {
  const { secret, sourced } = input;
  const named = {
    reference: formatSecretUri({ folder: secret.path, name: secret.name }),
    ...("declaredName" in question ? { declaredName: question.declaredName } : {}),
  };
  if (secret.stored !== null) return storedAnswerOf(question, named, input);
  if (sourced !== undefined && "value" in sourced) return { ...named, value: sourced.value };
  const { code, detail } = sourced?.error ?? {
    code: "secret_source_rejected" as const,
    detail: "The secret source gave no answer.",
  };
  return refusedSecretAnswerOf(question, code, detail);
}

/** The value of a secret of the internal store. */
function storedAnswerOf(
  question: ISecretQuestion,
  named: ISecretAnswer,
  input: IBoundSecretAnswerOfArgs,
): ISecretAnswer {
  const { tenantId, keyRing, secret } = input;
  const { folderId, stored } = secret;
  const value =
    stored === null
      ? undefined
      : decryptValue({
          keyRing,
          place: { tenantId, folderId, secretId: stored.secretId },
          encrypted: stored,
        });
  if (stored === null || value?.isOk !== true) {
    return refusedSecretAnswerOf(question, "secret_decryption_failed", "The secret cannot be decrypted.");
  }
  return { ...named, value: value.value, version: String(stored.version) };
}
