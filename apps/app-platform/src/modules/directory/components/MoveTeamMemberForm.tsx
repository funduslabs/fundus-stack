import { FundusError } from "@fundusstack/platform-sdk/core";
import {
  Form,
  Alert,
  Button,
  Combobox,
  DialogBody,
  DialogFooter,
  Field,
  type IComboboxProps,
} from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useMoveTeamMember } from "../hooks/useMoveTeamMember.ts";
import { useTeamOptions } from "../hooks/useTeamOptions.ts";
import type { IMoveTeamMemberDialogProps } from "../interfaces/IMoveTeamMemberDialogProps.ts";

/**
 * The new team of a member, what changes for them, and the move.
 *
 * @param props The member, their team, where they were dropped, and how to close the dialog.
 * @returns The form.
 */
export function MoveTeamMemberForm(props: IMoveTeamMemberDialogProps): JSX.Element {
  const { move, target, onOpenChange } = props;
  const { i18n } = useHost();
  const t = useDirectoryText();
  const [targetId, setTargetId] = useState<string | null>(target?.id ?? null);
  const teams = useTeamOptions({ known: target, movedId: undefined }).filter(
    ({ value }) => value !== move.team.id,
  );
  const write = useMoveTeamMember(props);
  const chosen = teams.find(({ value }) => value === targetId);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (chosen !== undefined && !write.isPending) write.mutate({ id: chosen.value, name: chosen.label });
  }
  return (
    <Form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        <NewTeamField options={teams} value={targetId} onValueChange={setTargetId} />
        <Alert tone="warning" title={t.fixed("membersMoveTitle")}>
          {t("membersMoveWarning", { team: move.team.name })}
        </Alert>
        {write.error !== null && (
          <Alert tone="danger" role="alert" title={i18n.fixed("orgAccess.notSaved")}>
            {isNotHeld(write.error) ? t.fixed("membersMoveNotHeld") : describeWriteError(i18n, write.error)}
          </Alert>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={() => onOpenChange(false)}>
          {i18n.fixed("orgAccess.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={write.isPending}>
          {t.fixed("teamsMoveSubmit")}
        </Button>
      </DialogFooter>
    </Form>
  );
}

/** The team to move to, with search. */
function NewTeamField(
  props: Required<Pick<IComboboxProps, "options" | "value" | "onValueChange">>,
): JSX.Element {
  const t = useDirectoryText();
  return (
    <Field
      label={t.fixed("membersMoveTeam")}
      required
      isMissing={!props.options.some(({ value }) => value === props.value)}
    >
      <Combobox {...props} searchPlaceholder={t("teamsSearch")} emptyText={t("teamsNoMatch")} />
    </Field>
  );
}

/** Whether the new team confers something the viewer does not hold. */
function isNotHeld(error: Error): boolean {
  return error instanceof FundusError && error.code === "permission_not_held";
}
