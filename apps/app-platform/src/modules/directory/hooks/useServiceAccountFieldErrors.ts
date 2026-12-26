import { FundusError } from "@fundusstack/platform-sdk/core";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { invalidFieldsOf } from "../../../services/invalidFieldsOf.ts";
import type { IServiceAccountFieldErrors } from "../interfaces/IServiceAccountFieldErrors.ts";
import type { IServiceAccountForm } from "../interfaces/IServiceAccountForm.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { SERVICE_ACCOUNT_FIELD_TEXTS } from "../constants/SERVICE_ACCOUNT_FIELD_TEXTS.ts";

/**
 * Where the form that creates a service account shows a refusal: at the
 * field the platform names, at the name for a taken name, else above the fields.
 *
 * @param form The form.
 * @returns The texts at the fields.
 */
export function useServiceAccountFieldErrors({
  create,
  isBadDate,
}: IServiceAccountForm): IServiceAccountFieldErrors {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const invalid = invalidFieldsOf(create.error);
  const isNameTaken = create.error instanceof FundusError && create.error.code === "name_taken";
  const at = (field: keyof typeof SERVICE_ACCOUNT_FIELD_TEXTS): string | undefined =>
    invalid.has(field) ? t(SERVICE_ACCOUNT_FIELD_TEXTS[field]) : undefined;
  return {
    name: isNameTaken ? i18n.t("errors.name_taken") : at("name"),
    description: at("description"),
    owner: at("owner"),
    expiresAt: isBadDate ? t("serviceAccountsFormInvalidExpiresAt") : at("expiresAt"),
    other: create.isError && invalid.size === 0 && !isNameTaken ? errorText(i18n, create.error) : undefined,
  };
}
