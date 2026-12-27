import { FundusError } from "@fundusstack/platform-sdk/core";
import { invalidFieldsOf } from "../../../services/invalidFieldsOf.ts";
import type { ICredentialErrors } from "../interfaces/ICredentialErrors.ts";
import type { ICredentialErrorsOfArgs } from "../interfaces/ICredentialErrorsOfArgs.ts";

/**
 * Where the form that creates a client credential shows a refusal: at the
 * field the platform names, at the name for a taken name, at the key for a
 * key the platform cannot use (`invalid_request`), else above the fields.
 *
 * @param args The refusal, the kind and whether the browser refused the key.
 * @returns Where to show it.
 */
export function credentialErrorsOf({
  error,
  kind,
  isPublicKeyRefused,
}: ICredentialErrorsOfArgs): ICredentialErrors {
  const invalid = invalidFieldsOf(error);
  const isNameTaken = error instanceof FundusError && error.code === "name_taken";
  const isKeyRefused =
    isPublicKeyRefused ||
    invalid.has("publicKey") ||
    (kind === "key" && error instanceof FundusError && error.code === "invalid_request");
  return {
    isNameTaken,
    isNameInvalid: invalid.has("name"),
    isKeyRefused,
    isOther: error !== null && invalid.size === 0 && !isNameTaken && !isKeyRefused,
  };
}
