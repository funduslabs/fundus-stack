import type { Assignee } from "@fundusstack/platform-sdk";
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
  Switch,
  toast,
} from "@fundusstack/ui";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import { assignAccess, directAccessIds } from "../api/organizationWrites.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";
import { describeWriteError } from "../../services/describeWriteError.ts";
import { PrincipalPicker } from "../../components/PrincipalPicker.tsx";
import { principalKey } from "../../services/principalKey.ts";
import { useDialogReturnFocus } from "../../hooks/useDialogReturnFocus.ts";

interface AssignToDialogProps {
  readonly kind: "roles" | "permissions";
  readonly target: { readonly id: string; readonly name: string };
  /** Who holds it directly already; they cannot be chosen again. */
  readonly assigned: readonly Assignee[];
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

/** The kinds of principals a role or permission is given to. */
const ASSIGNEE_TYPES: readonly IPrincipalReference["type"][] = ["users", "teams", "service-accounts"];

/**
 * Gives a role or permission to users, teams and service accounts chosen
 * in the picker, one request per principal. The first refusal of the API
 * stops it and is shown; principals given it before stay as they are.
 */
export function AssignToDialog(props: AssignToDialogProps) {
  const { i18n } = useHost();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} size="lg" closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>{i18n.t("orgAccess.assignees.assignTitle", { name: props.target.name })}</DialogTitle>
          <DialogDescription>{i18n.t("orgAccess.grants.assign.description")}</DialogDescription>
        </DialogHeader>
        {props.open && <AssignToForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}

/** The choice and its submission. */
function AssignToForm({ kind, target, assigned, onOpenChange }: AssignToDialogProps) {
  const { i18n } = useHost();
  const [selected, setSelected] = useState<Map<string, IPrincipalReference>>(new Map());
  const [includeSubteams, setIncludeSubteams] = useState(false);
  const write = useOrganizationWrite({
    changes: CHANGES.access,
    write: async (fetch, principals: readonly IPrincipalReference[]) => {
      const given: IPrincipalReference[] = [];
      for (const subject of principals) {
        // Giving it again would replace the reach (`includeSubteams`) of an existing team
        // assignment, and the list of assignees may not have shown it: leave those alone.
        if ((await directAccessIds(fetch, { subject, kind })).has(target.id)) continue;
        await assignAccess(fetch, { subject, kind, ids: [target.id], includeSubteams });
        given.push(subject);
      }
      return given;
    },
    done: (given, principals) => {
      toast(i18n.t("orgAccess.assignees.assigned", { name: target.name, count: given.length }), {
        ...(given.length < principals.length
          ? {
              description: i18n.t("orgAccess.assignees.alreadyHeld", {
                count: principals.length - given.length,
              }),
            }
          : {}),
        variant: "success",
      });
      onOpenChange(false);
    },
  });
  const choosesTeams = [...selected.values()].some((principal) => principal.type === "teams");
  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();
        write.mutate([...selected.values()]);
      }}
    >
      <DialogBody className="flex flex-col gap-6">
        <PrincipalPicker
          types={ASSIGNEE_TYPES}
          selected={selected}
          onSelectedChange={setSelected}
          excluded={new Set(assigned.map(principalKey))}
        />
        {choosesTeams && (
          <Field
            orientation="horizontal"
            label={i18n.t("orgAccess.grants.includeSubteams")}
            description={i18n.t("orgAccess.grants.includeSubteamsDescription")}
          >
            <Switch checked={includeSubteams} onCheckedChange={setIncludeSubteams} />
          </Field>
        )}
        {write.error !== null && (
          <Alert tone="danger" role="alert" title={i18n.t("orgAccess.grants.assign.refused")}>
            {describeWriteError(i18n, write.error)}
          </Alert>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={() => onOpenChange(false)}>
          {i18n.t("orgAccess.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={write.isPending} disabled={selected.size === 0}>
          {i18n.t("orgAccess.grants.assign.submit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
