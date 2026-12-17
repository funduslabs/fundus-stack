import {
  Alert,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  Textarea,
} from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import { createTeam, updateTeam } from "../api/organizationWrites.ts";
import { useIdempotencyKey } from "../../hooks/useIdempotencyKey.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import { describeWriteError } from "../../services/describeWriteError.ts";
import { useDialogReturnFocus } from "../../hooks/useDialogReturnFocus.ts";

/** The longest name and description the API takes. */
const MAX_NAME = 120;
const MAX_DESCRIPTION = 500;

/** A new team, top-level or below a parent. */
interface CreateTeam {
  readonly mode: "create";
  readonly parent?: { readonly id: string; readonly name: string };
}

/** A team to rename, as it was read. */
interface EditTeam {
  readonly mode: "edit";
  readonly team: { readonly id: string; readonly name: string; readonly description: string };
  readonly etag: string | undefined;
}

type TeamFormDialogProps = (CreateTeam | EditTeam) & {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

/**
 * Creates a team (top-level or a subteam) and opens it, or renames a team
 * and changes its description.
 */
export function TeamFormDialog(props: TeamFormDialogProps) {
  const { i18n } = useHost();
  const returnFocus = useDialogReturnFocus();
  const title =
    props.mode === "edit"
      ? i18n.t("orgAccess.teams.editTitle", { name: props.team.name })
      : props.parent === undefined
        ? i18n.t("orgAccess.teams.createTitle")
        : i18n.t("orgAccess.teams.createSubteamTitle", { name: props.parent.name });
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{i18n.t("orgAccess.teams.formDescription")}</DialogDescription>
        </DialogHeader>
        {props.open && <TeamForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}

/** The fields and their submission. */
function TeamForm(props: TeamFormDialogProps) {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const [name, setName] = useState(props.mode === "edit" ? props.team.name : "");
  const [description, setDescription] = useState(props.mode === "edit" ? props.team.description : "");
  // The version the draft started from: a change made meanwhile is refused (`412`), never overwritten.
  const [etag] = useState(props.mode === "edit" ? props.etag : undefined);
  const idempotencyKey = useIdempotencyKey();
  const write = useOrganizationWrite({
    changes: CHANGES.teams,
    write: async (fetch, input: { name: string; description: string }) => {
      if (props.mode === "edit") {
        await updateTeam(fetch, { id: props.team.id, etag, ...input });
        return props.team.id;
      }
      const parent = props.parent === undefined ? {} : { parentId: props.parent.id };
      return createTeam(fetch, {
        ...input,
        idempotencyKey: idempotencyKey({ ...input, ...parent }),
        ...parent,
      });
    },
    success: (input) =>
      i18n.t(props.mode === "edit" ? "orgAccess.teams.saved" : "orgAccess.teams.created", {
        name: input.name,
      }),
    done: (id) => {
      props.onOpenChange(false);
      if (props.mode === "create") void navigate({ to: `/organization/teams/${encodeURIComponent(id)}` });
    },
  });
  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();
        write.mutate({ name: name.trim(), description: description.trim() });
      }}
    >
      <DialogBody className="flex flex-col gap-5">
        <Field label={i18n.t("orgAccess.name")} required>
          <Input value={name} maxLength={MAX_NAME} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label={i18n.t("orgAccess.description")}>
          <Textarea
            value={description}
            maxLength={MAX_DESCRIPTION}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        {write.error !== null && (
          <Alert tone="danger" role="alert" title={i18n.t("orgAccess.notSaved")}>
            {describeWriteError(i18n, write.error)}
          </Alert>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={() => props.onOpenChange(false)}>
          {i18n.t("orgAccess.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={write.isPending} disabled={name.trim() === ""}>
          {props.mode === "edit" ? i18n.t("orgAccess.save") : i18n.t("orgAccess.teams.create")}
        </Button>
      </DialogFooter>
    </form>
  );
}
