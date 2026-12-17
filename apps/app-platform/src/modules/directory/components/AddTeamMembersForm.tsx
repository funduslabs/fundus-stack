import { Alert, Button, DialogBody, DialogFooter } from "@fundusstack/ui";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import { PrincipalPicker } from "../../../components/PrincipalPicker.tsx";
import { principalKey } from "../../../services/principalKey.ts";
import type { IAddTeamMembersFormProps } from "../interfaces/IAddTeamMembersFormProps.ts";
import { TEAM_MEMBER_TYPES } from "../constants/TEAM_MEMBER_TYPES.ts";
import { useAddTeamMembers } from "../hooks/useAddTeamMembers.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Chooses users and service accounts and adds them to a team.
 *
 * @param props The team, its members and how to close the dialog.
 * @returns The form.
 */
export function AddTeamMembersForm({ team, members, onDone }: IAddTeamMembersFormProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const [selected, setSelected] = useState<Map<string, IPrincipalReference>>(new Map());
  const write = useAddTeamMembers(team, onDone);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    write.mutate({ teamId: team.id, members: [...selected.values()] });
  }
  return (
    <form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        <PrincipalPicker
          types={TEAM_MEMBER_TYPES}
          selected={selected}
          onSelectedChange={setSelected}
          excluded={new Set(members.map(principalKey))}
        />
        {write.error !== null && (
          <Alert tone="danger" role="alert" title={i18n.t("orgAccess.notSaved")}>
            {describeWriteError(i18n, write.error)}
          </Alert>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onDone}>
          {i18n.t("orgAccess.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={write.isPending} disabled={selected.size === 0}>
          {t("membersAddSubmit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
