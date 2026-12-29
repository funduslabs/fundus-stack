import { Combobox, Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountOwnerFieldsProps } from "../interfaces/IServiceAccountOwnerFieldsProps.ts";
import { useOwnerOptions } from "../hooks/useOwnerOptions.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The owner and the expiry of a new service account.
 *
 * @param props The form and what it says at its fields.
 * @returns The two fields.
 */
export function ServiceAccountOwnerFields({ form, errors }: IServiceAccountOwnerFieldsProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const options = useOwnerOptions();
  return (
    <>
      <Field
        label={t.fixed("serviceAccountsFormOwner")}
        description={t.fixed("serviceAccountsFormOwnerDescription")}
        error={errors.owner}
        required
      >
        <Combobox
          options={options}
          value={form.draft.ownerId}
          onValueChange={form.handleOwnerChange}
          placeholder={t("serviceAccountsFormOwnerPlaceholder")}
          searchPlaceholder={i18n.t("common.search")}
          emptyText={i18n.t("common.noResults")}
        />
      </Field>
      <Field
        label={t.fixed("serviceAccountsFormExpiresOn")}
        description={t.fixed("serviceAccountsFormExpiresOnDescription")}
        error={errors.expiresAt}
      >
        <Input type="date" value={form.draft.expiresOn} onChange={form.handleExpiresOnChange} />
      </Field>
    </>
  );
}
