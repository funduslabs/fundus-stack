import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Fieldset,
  Spinner,
  Switch,
  toast,
} from "@fundusstack/ui";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import { type AccessInput, assignAccess, directAccessIds } from "../api/organizationWrites.ts";
import { useAllPermissions, useAllRoles } from "../api/useCatalogue.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";
import { describeWriteError } from "../../services/describeWriteError.ts";
import { PermissionChecklist } from "./PermissionChecklist.tsx";
import { useDialogReturnFocus } from "../../hooks/useDialogReturnFocus.ts";
import { InlineReadError } from "../../components/InlineReadError.tsx";

interface AssignAccessDialogProps {
  readonly subject: IPrincipalReference;
  /** The subject's name, for the title. */
  readonly subjectName: string;
  readonly kind: "roles" | "permissions";
  /** What the subject holds directly already; shown checked and locked. */
  readonly assigned: ReadonlySet<string>;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

/**
 * Gives roles or permissions to a user, team or service account. Teams
 * choose whether the assignment also reaches the members of their
 * subteams. The API refuses what the user does not hold (no escalation)
 * and products that are not enabled; the dialog shows its refusal.
 */
export function AssignAccessDialog(props: AssignAccessDialogProps) {
  const { i18n } = useHost();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent {...returnFocus} size="lg" closeLabel={i18n.t("orgAccess.close")}>
        <DialogHeader>
          <DialogTitle>
            {i18n.t(`orgAccess.grants.assign.${props.kind}Title`, { name: props.subjectName })}
          </DialogTitle>
          <DialogDescription>{i18n.t("orgAccess.grants.assign.description")}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so each opening starts with an empty choice. */}
        {props.open && <AssignAccessForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}

/** The choice and its submission. */
function AssignAccessForm({ subject, kind, assigned, onOpenChange }: AssignAccessDialogProps) {
  const { i18n } = useHost();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [includeSubteams, setIncludeSubteams] = useState(false);
  const write = useOrganizationWrite({
    changes: CHANGES.access,
    write: async (fetch, input: AccessInput) => {
      // Given meanwhile (another admin, another tab): giving it again would replace its reach.
      const held = await directAccessIds(fetch, input);
      const ids = input.ids.filter((id) => !held.has(id));
      if (ids.length > 0) await assignAccess(fetch, { ...input, ids });
      return ids.length;
    },
    done: (count) => {
      toast(i18n.t(`orgAccess.grants.assign.${kind}Done`, { count }), { variant: "success" });
      onOpenChange(false);
    },
  });
  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();
        write.mutate({ subject, kind, ids: [...selected], includeSubteams });
      }}
    >
      <DialogBody className="flex flex-col gap-6">
        {kind === "permissions" ? (
          <PermissionChoice assigned={assigned} selected={selected} onSelectedChange={setSelected} />
        ) : (
          <RoleChoice assigned={assigned} selected={selected} onSelectedChange={setSelected} />
        )}
        {subject.type === "teams" && (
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

/** What the choices of roles and permissions get. */
interface ChoiceProps {
  readonly assigned: ReadonlySet<string>;
  readonly selected: ReadonlySet<string>;
  readonly onSelectedChange: (selected: Set<string>) => void;
}

/** Every permission of the organisation. */
function PermissionChoice({ assigned, selected, onSelectedChange }: ChoiceProps) {
  const { i18n } = useHost();
  const permissions = useAllPermissions();
  if (permissions.isError) {
    return <InlineReadError error={permissions.error} onRetry={() => void permissions.refetch()} />;
  }
  if (permissions.data === undefined) return <Spinner label={i18n.t("orgAccess.loading")} />;
  return (
    <PermissionChecklist
      permissions={permissions.data}
      selected={selected}
      onSelectedChange={onSelectedChange}
      locked={assigned}
    />
  );
}

/** Every role of the organisation. */
function RoleChoice({ assigned, selected, onSelectedChange }: ChoiceProps) {
  const { i18n } = useHost();
  const roles = useAllRoles();
  if (roles.isError) return <InlineReadError error={roles.error} onRetry={() => void roles.refetch()} />;
  if (roles.data === undefined) return <Spinner label={i18n.t("orgAccess.loading")} />;
  // Every active user holds `member`; it is never given or taken.
  const assignable = roles.data.filter((role) => role.builtIn !== "member");
  return (
    <Fieldset legend={i18n.t("orgAccess.roles.title")}>
      {assignable.map((role) => {
        const isAssigned = assigned.has(role.id);
        return (
          <Field
            key={role.id}
            orientation="horizontal"
            label={role.name ?? role.id}
            description={role.description}
            disabled={isAssigned}
          >
            <Checkbox
              checked={isAssigned || selected.has(role.id)}
              onCheckedChange={(checked) => {
                const next = new Set(selected);
                if (checked === true) next.add(role.id);
                else next.delete(role.id);
                onSelectedChange(next);
              }}
            />
          </Field>
        );
      })}
    </Fieldset>
  );
}
