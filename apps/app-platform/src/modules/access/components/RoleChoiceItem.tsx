import { Checkbox, Field } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IRoleChoiceItemProps } from "../interfaces/IRoleChoiceItemProps.ts";
import { toggledSelection } from "../services/toggledSelection.ts";

/**
 * One role to choose, with its description; locked when held already.
 *
 * @param props The role, whether it is held, and the choice.
 * @returns The field.
 */
export function RoleChoiceItem({
  role,
  isAssigned,
  selected,
  onSelectedChange,
}: IRoleChoiceItemProps): JSX.Element {
  function handleCheckedChange(checked: boolean | "indeterminate"): void {
    onSelectedChange(toggledSelection(selected, role.id, checked));
  }
  return (
    <Field
      orientation="horizontal"
      label={role.name ?? role.id}
      description={role.description}
      disabled={isAssigned}
    >
      <Checkbox checked={isAssigned || selected.has(role.id)} onCheckedChange={handleCheckedChange} />
    </Field>
  );
}
