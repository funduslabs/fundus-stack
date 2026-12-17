import { FundusError } from "@fundusstack/core";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { invalidFieldsOf } from "../../../services/invalidFieldsOf.ts";
import type { IServiceAccountFieldErrors } from "../interfaces/IServiceAccountFieldErrors.ts";
import type { IServiceAccountForm } from "../interfaces/IServiceAccountForm.ts";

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
  const invalid = invalidFieldsOf(create.error);
  const isNameTaken = create.error instanceof FundusError && create.error.code === "name_taken";
  const at = (field: string): string | undefined =>
    invalid.has(field) ? i18n.t(`serviceAccounts.form.invalid.${field}`) : undefined;
  return {
    name: isNameTaken ? i18n.t("errors.name_taken") : at("name"),
    description: at("description"),
    owner: at("owner"),
    expiresAt: isBadDate ? i18n.t("serviceAccounts.form.invalid.expiresAt") : at("expiresAt"),
    other: create.isError && invalid.size === 0 && !isNameTaken ? errorText(i18n, create.error) : undefined,
  };
}
