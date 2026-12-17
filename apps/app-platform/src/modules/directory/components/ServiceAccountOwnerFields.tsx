import { Combobox, Field, Input } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountOwnerFieldsProps } from "../interfaces/IServiceAccountOwnerFieldsProps.ts";
import { useOwnerOptions } from "../hooks/useOwnerOptions.ts";

/**
 * The owner and the expiry of a new service account.
 *
 * @param props The form and what it says at its fields.
 * @returns The two fields.
 */
export function ServiceAccountOwnerFields({ form, errors }: IServiceAccountOwnerFieldsProps): JSX.Element {
  const { i18n } = useHost();
  const options = useOwnerOptions();
  return (
    <>
      <Field
        label={i18n.t("serviceAccounts.form.owner")}
        description={i18n.t("serviceAccounts.form.ownerDescription")}
        error={errors.owner}
        required
      >
        <Combobox
          options={options}
          value={form.draft.ownerId}
          onValueChange={form.handleOwnerChange}
          placeholder={i18n.t("serviceAccounts.form.ownerPlaceholder")}
          searchPlaceholder={i18n.t("common.search")}
          emptyText={i18n.t("common.noResults")}
        />
      </Field>
      <Field
        label={i18n.t("serviceAccounts.form.expiresOn")}
        description={i18n.t("serviceAccounts.form.expiresOnDescription")}
        error={errors.expiresAt}
      >
        <Input type="date" value={form.draft.expiresOn} onChange={form.handleExpiresOnChange} />
      </Field>
    </>
  );
}
