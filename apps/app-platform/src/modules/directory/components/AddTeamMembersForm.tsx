import {
  FormProblem,
  Form,
  Alert,
  Button,
  DialogBody,
  DialogFooter,
  principalKey,
} from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import type { IAddTeamMembersFormProps } from "../interfaces/IAddTeamMembersFormProps.ts";
import { useAddTeamMembers } from "../hooks/useAddTeamMembers.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { teamMemberOf } from "../services/teamMemberOf.ts";
import { TeamMembersField } from "./TeamMembersField.tsx";

/**
 * Chooses users and service accounts and adds them to a team. The suggestions stay open for the next choice, so
 * they open above the field, where they do not cover the button.
 *
 * @param props The team, its members and how to close the dialog.
 * @returns The form.
 */
export function AddTeamMembersForm({ team, members, onDone }: IAddTeamMembersFormProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const [memberKeys, setMemberKeys] = useState<readonly string[]>([]);
  const write = useAddTeamMembers(team, onDone);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (memberKeys.length === 0 || write.isPending) return;
    write.mutate({ teamId: team.id, members: memberKeys.flatMap((key) => teamMemberOf(key) ?? []) });
  }
  return (
    <Form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        <TeamMembersField
          values={memberKeys}
          onValuesChange={setMemberKeys}
          excluded={new Set(members.map(principalKey))}
          popupSide="top"
        />
        <FormProblem problem={memberKeys.length === 0 && t.fixed("membersAddMissing")} />
        {write.error !== null && (
          <Alert tone="danger" role="alert" title={i18n.fixed("orgAccess.notSaved")}>
            {describeWriteError(i18n, write.error)}
          </Alert>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onDone}>
          {i18n.fixed("orgAccess.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={write.isPending}>
          {t.fixed("membersAddSubmit")}
        </Button>
      </DialogFooter>
    </Form>
  );
}
