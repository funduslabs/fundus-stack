import { Field, TagInput } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useRoleOptions } from "../hooks/useRoleOptions.ts";
import type { IInviteUserFormProps } from "../interfaces/IInviteUserFormProps.ts";

/**
 * The roles an invited person gets when they accept.
 *
 * @param props The dialog's state and the invitation.
 * @returns The field.
 */
export function InviteUserRolesField({ form }: IInviteUserFormProps): JSX.Element {
  const t = useDirectoryText();
  const roles = useRoleOptions();
  return (
    <Field label={t.fixed("invitationsRoles")} description={t.fixed("invitationsRolesDescription")}>
      <TagInput
        options={roles}
        values={form.roleIds}
        onValuesChange={form.handleRolesChange}
        placeholder={t("teamsFormRolesPlaceholder")}
      />
    </Field>
  );
}
