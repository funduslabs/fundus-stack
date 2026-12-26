import { SECRET_NAME_PATTERN } from "../constants/SECRET_NAME_PATTERN.ts";
import type { ISecretDraft } from "../interfaces/ISecretDraft.ts";
import type { ISecretDraftErrors } from "../interfaces/ISecretDraftErrors.ts";
import { secretValueError } from "./secretValueError.ts";

/**
 * What keeps a new secret from being created: a missing or invalid name, a missing or too long value.
 *
 * @param secret The name and value the user entered.
 * @returns The problem of each field that has one; empty when the secret can be created.
 */
export function secretDraftErrors(secret: ISecretDraft): ISecretDraftErrors {
  function nameError(): ISecretDraftErrors["name"] {
    if (secret.name === "") return "secretCreateForm.nameMissing";
    return SECRET_NAME_PATTERN.test(secret.name) ? undefined : "secretCreateForm.nameInvalid";
  }
  const name = nameError();
  const value = secretValueError(secret.value);
  return { ...(name && { name }), ...(value && { value }) };
}
