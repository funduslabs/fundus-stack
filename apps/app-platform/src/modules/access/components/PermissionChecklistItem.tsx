import { Checkbox, Code, Field } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IPermissionChecklistItemProps } from "../interfaces/IPermissionChecklistItemProps.ts";
import { toggledSelection } from "../services/toggledSelection.ts";

/**
 * One permission as a checkbox, with the label and description of its manifest and its id.
 *
 * @param props The permission, the choice and whether it is locked.
 * @returns The field.
 */
export function PermissionChecklistItem({
  permission,
  selected,
  onSelectedChange,
  isLocked,
  disabled,
}: IPermissionChecklistItemProps): JSX.Element {
  function handleCheckedChange(checked: boolean | "indeterminate"): void {
    onSelectedChange(toggledSelection(selected, permission.id, checked));
  }
  const description = (
    <>
      {permission.description}
      {/* The id on its own line, clear of the text above. */}
      <span className={permission.description ? "mt-1.5 block" : "block"}>
        <Code>{permission.id}</Code>
      </span>
    </>
  );
  return (
    <Field
      orientation="horizontal"
      label={permission.name ?? permission.id}
      description={description}
      disabled={disabled || isLocked}
    >
      <Checkbox
        data-permission={permission.id}
        checked={isLocked || selected.has(permission.id)}
        onCheckedChange={handleCheckedChange}
      />
    </Field>
  );
}
