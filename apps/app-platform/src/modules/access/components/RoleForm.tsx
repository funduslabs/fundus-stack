import { Form, DialogBody } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { WriteRefusal } from "./WriteRefusal.tsx";
import type { IRoleFormDialogProps } from "../interfaces/IRoleFormDialogProps.ts";
import { RoleFormFields } from "./RoleFormFields.tsx";
import { RoleFormFooter } from "./RoleFormFooter.tsx";
import { SearchablePermissions } from "./SearchablePermissions.tsx";
import { useRoleDraft } from "../hooks/useRoleDraft.ts";
import { useSaveRole } from "../hooks/useSaveRole.ts";

/**
 * The name, description and, for a new role, permissions of a role and their submission.
 *
 * @param props The role to create or to rename, and how to close the dialog.
 * @returns The form.
 */
export function RoleForm(props: IRoleFormDialogProps): JSX.Element {
  const { i18n } = useHost();
  const draft = useRoleDraft(props);
  const name = draft.name.trim();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  // The version the draft started from: a change made meanwhile is refused (`412`), never overwritten.
  const [etag] = useState(props.mode === "edit" ? props.etag : undefined);
  const write = useSaveRole(props, etag, selected);
  // The roles are read again after saving, now with this one.
  const isNameTaken = draft.isNameTaken && !write.isPending && !write.isSuccess;
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (name === "" || isNameTaken || write.isPending) return;
    write.mutate({ name, description: draft.description.trim() });
  }
  function handleCancel(): void {
    props.onOpenChange(false);
  }
  return (
    <Form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-5">
        <RoleFormFields {...draft} isNameTaken={isNameTaken} />
        {props.mode === "create" && (
          <SearchablePermissions selected={selected} onSelectedChange={setSelected} />
        )}
        <WriteRefusal title={i18n.fixed("orgAccess.notSaved")} error={write.error} />
      </DialogBody>
      <RoleFormFooter
        mode={props.mode}
        isPending={write.isPending}
        permissionCount={selected.size}
        onCancel={handleCancel}
      />
    </Form>
  );
}
