import { DialogBody } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { AllPermissionsChecklist } from "./AllPermissionsChecklist.tsx";
import { WriteRefusal } from "./WriteRefusal.tsx";
import type { IRoleFormDialogProps } from "../interfaces/IRoleFormDialogProps.ts";
import { RoleFormFields } from "./RoleFormFields.tsx";
import { RoleFormFooter } from "./RoleFormFooter.tsx";
import { useSaveRole } from "../hooks/useSaveRole.ts";

/**
 * The name, description and, for a new role, permissions of a role and their submission.
 *
 * @param props The role to create or to rename, and how to close the dialog.
 * @returns The form.
 */
export function RoleForm(props: IRoleFormDialogProps): JSX.Element {
  const { i18n } = useHost();
  const [name, setName] = useState(props.mode === "edit" ? props.role.name : "");
  const [description, setDescription] = useState(props.mode === "edit" ? props.role.description : "");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  // The version the draft started from: a change made meanwhile is refused (`412`), never overwritten.
  const [etag] = useState(props.mode === "edit" ? props.etag : undefined);
  const write = useSaveRole(props, etag, selected);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    write.mutate({ name: name.trim(), description: description.trim() });
  }
  function handleCancel(): void {
    props.onOpenChange(false);
  }
  return (
    <form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-5">
        <RoleFormFields
          name={name}
          description={description}
          onNameChange={setName}
          onDescriptionChange={setDescription}
        />
        {props.mode === "create" && (
          <AllPermissionsChecklist selected={selected} onSelectedChange={setSelected} />
        )}
        <WriteRefusal title={i18n.t("orgAccess.notSaved")} error={write.error} />
      </DialogBody>
      <RoleFormFooter
        mode={props.mode}
        isPending={write.isPending}
        isEmpty={name.trim() === ""}
        onCancel={handleCancel}
      />
    </form>
  );
}
