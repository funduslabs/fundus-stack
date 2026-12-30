import { Field, Heading, TagInput, Text } from "@fundusstack/module-sdk/components";
import { type JSX, useId } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { usePermissionOptions } from "../hooks/usePermissionOptions.ts";
import { useRoleOptions } from "../hooks/useRoleOptions.ts";
import type { IServiceAccountFieldsProps } from "../interfaces/IServiceAccountFieldsProps.ts";

/**
 * The roles and permissions a new service account gets once it exists.
 *
 * @param props The form.
 * @returns The section with the two fields, each a text field that shows the choice as tags.
 */
export function ServiceAccountAccessFields({ form }: IServiceAccountFieldsProps): JSX.Element {
  const t = useDirectoryText();
  const titleId = useId();
  const roles = useRoleOptions();
  const permissions = usePermissionOptions();
  return (
    <section aria-labelledby={titleId} className="mt-2 border-t border-border-subtle pt-5">
      <Heading id={titleId} level={3} size="sm">
        {t.fixed("serviceAccountsFormAccess")}
      </Heading>
      <Text size="sm" tone="muted" className="mt-1">
        {t.fixed("serviceAccountsFormAccessDescription")}
      </Text>
      <div className="mt-4 flex flex-col gap-4">
        <Field label={t.fixed("serviceAccountsFormRoles")}>
          <TagInput
            options={roles}
            values={form.draft.roleIds}
            onValuesChange={form.handleRolesChange}
            placeholder={t("teamsFormRolesPlaceholder")}
          />
        </Field>
        <Field label={t.fixed("serviceAccountsFormPermissions")}>
          <TagInput
            options={permissions}
            values={form.draft.permissionIds}
            onValuesChange={form.handlePermissionsChange}
            placeholder={t("serviceAccountsFormPermissionsPlaceholder")}
          />
        </Field>
      </div>
    </section>
  );
}
