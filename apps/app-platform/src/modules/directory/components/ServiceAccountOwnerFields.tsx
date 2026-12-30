import { Combobox, DatePicker, Field } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { todayOf } from "../../../services/todayOf.ts";
import type { IServiceAccountOwnerFieldsProps } from "../interfaces/IServiceAccountOwnerFieldsProps.ts";
import { useOwnerOptions } from "../hooks/useOwnerOptions.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The owner and the expiry of a new service account, side by side where there is room.
 *
 * @param props The form and what it says at its fields.
 * @returns The two fields.
 */
export function ServiceAccountOwnerFields({ form, errors }: IServiceAccountOwnerFieldsProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const options = useOwnerOptions();
  const [today] = useState(() => todayOf(new Date()));
  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <Field
        label={t.fixed("serviceAccountsFormOwner")}
        description={t.fixed("serviceAccountsFormOwnerDescription")}
        isMissing={form.draft.ownerId === null}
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
        <DatePicker
          value={form.draft.expiresOn}
          onValueChange={form.handleExpiresOnChange}
          min={today}
          isClearable
        />
      </Field>
    </div>
  );
}
