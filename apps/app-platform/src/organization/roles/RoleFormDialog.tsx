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
  Spinner,
  Textarea,
} from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import { PermissionChecklist } from "../access/PermissionChecklist.tsx";
import { createRole, updateRole } from "../api/organizationWrites.ts";
import { useAllPermissions } from "../api/useCatalogue.ts";
import { useIdempotencyKey } from "../../hooks/useIdempotencyKey.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import { describeWriteError } from "../../services/describeWriteError.ts";
import { useDialogReturnFocus } from "../../hooks/useDialogReturnFocus.ts";
import { InlineReadError } from "../../components/InlineReadError.tsx";

/** The longest name and description the API takes. */
const MAX_NAME = 120;
const MAX_DESCRIPTION = 500;

/** A new custom role. */
interface CreateRole {
  readonly mode: "create";
}

/** A custom role to rename, as it was read. */
interface EditRole {
  readonly mode: "edit";
  readonly role: { readonly id: string; readonly name: string; readonly description: string };
  readonly etag: string | undefined;
}

type RoleFormDialogProps = (CreateRole | EditRole) & {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

/**
 * Creates a custom role with its permissions and opens it, or renames a
 * custom role and changes its description. The API refuses permissions
 * the user does not hold (no escalation); the dialog shows it.
 */
export function RoleFormDialog(props: RoleFormDialogProps) {
  const { i18n } = useHost();
  const returnFocus = useDialogReturnFocus();
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        {...returnFocus}
        size={props.mode === "create" ? "lg" : "md"}
        closeLabel={i18n.t("orgAccess.close")}
      >
        <DialogHeader>
          <DialogTitle>
            {props.mode === "edit"
              ? i18n.t("orgAccess.roles.editTitle", { name: props.role.name })
              : i18n.t("orgAccess.roles.createTitle")}
          </DialogTitle>
          <DialogDescription>{i18n.t("orgAccess.roles.formDescription")}</DialogDescription>
        </DialogHeader>
        {props.open && <RoleForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}

/** The fields and their submission. */
function RoleForm(props: RoleFormDialogProps) {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const permissions = useAllPermissions();
  const [name, setName] = useState(props.mode === "edit" ? props.role.name : "");
  const [description, setDescription] = useState(props.mode === "edit" ? props.role.description : "");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // The version the draft started from: a change made meanwhile is refused (`412`), never overwritten.
  const [etag] = useState(props.mode === "edit" ? props.etag : undefined);
  const idempotencyKey = useIdempotencyKey();
  const write = useOrganizationWrite({
    changes: CHANGES.roles,
    write: async (fetch, input: { name: string; description: string }) => {
      if (props.mode === "edit") {
        await updateRole(fetch, { id: props.role.id, etag, ...input });
        return props.role.id;
      }
      const permissionIds = [...selected].toSorted();
      return createRole(fetch, {
        ...input,
        permissionIds,
        idempotencyKey: idempotencyKey({ ...input, permissionIds }),
      });
    },
    success: (input) =>
      i18n.t(props.mode === "edit" ? "orgAccess.roles.saved" : "orgAccess.roles.created", {
        name: input.name,
      }),
    done: (id) => {
      props.onOpenChange(false);
      if (props.mode === "create") void navigate({ to: `/organization/roles/${encodeURIComponent(id)}` });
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
        {props.mode === "create" &&
          (permissions.isError ? (
            <InlineReadError error={permissions.error} onRetry={() => void permissions.refetch()} />
          ) : permissions.data === undefined ? (
            <Spinner label={i18n.t("orgAccess.loading")} />
          ) : (
            <PermissionChecklist
              permissions={permissions.data}
              selected={selected}
              onSelectedChange={setSelected}
            />
          ))}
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
          {props.mode === "edit" ? i18n.t("orgAccess.save") : i18n.t("orgAccess.roles.create")}
        </Button>
      </DialogFooter>
    </form>
  );
}
