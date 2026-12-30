import { Field, TagInput } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useTeamOptions } from "../hooks/useTeamOptions.ts";
import type { IInviteUserFormProps } from "../interfaces/IInviteUserFormProps.ts";

/**
 * The teams an invited person joins when they accept.
 *
 * @param props The dialog's state and the invitation.
 * @returns The field.
 */
export function InviteUserTeamsField({ form }: IInviteUserFormProps): JSX.Element {
  const t = useDirectoryText();
  const teams = useTeamOptions({ known: undefined, movedId: undefined });
  return (
    <Field label={t.fixed("invitationsTeams")} description={t.fixed("invitationsTeamsDescription")}>
      <TagInput
        options={teams}
        values={form.teamIds}
        onValuesChange={form.handleTeamsChange}
        placeholder={t("invitationsTeamsPlaceholder")}
      />
    </Field>
  );
}
