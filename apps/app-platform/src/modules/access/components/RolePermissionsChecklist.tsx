import type { JSX } from "react";
import { AllPermissionsChecklist } from "./AllPermissionsChecklist.tsx";
import type { IRolePermissionsChecklistProps } from "../interfaces/IRolePermissionsChecklistProps.ts";

/**
 * Every permission of the organisation, checked as the draft of a role chooses them.
 *
 * @param props The draft and whether every checkbox is locked.
 * @returns The checklist.
 */
export function RolePermissionsChecklist({ draft, disabled }: IRolePermissionsChecklistProps): JSX.Element {
  function handleSelectedChange(selected: ReadonlySet<string>): void {
    draft.select(selected);
  }
  return (
    <AllPermissionsChecklist
      selected={draft.selected}
      onSelectedChange={handleSelectedChange}
      disabled={disabled}
    />
  );
}
