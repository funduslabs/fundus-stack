import { Checkbox, Field, Highlight, Tile } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IRoleChoiceItemProps } from "../interfaces/IRoleChoiceItemProps.ts";
import { toggledSelection } from "../services/toggledSelection.ts";
import { RolePermissionCount } from "./RolePermissionCount.tsx";

/**
 * A tile with one role to choose, its description and how many permissions it has; locked when held already.
 *
 * @param props The role, whether it is held, the choice and the search to mark.
 * @returns The tile.
 */
export function RoleChoiceItem({
  role,
  isAssigned,
  search,
  selected,
  onSelectedChange,
}: IRoleChoiceItemProps): JSX.Element {
  function handleCheckedChange(checked: boolean | "indeterminate"): void {
    onSelectedChange(toggledSelection(selected, role.id, checked));
  }
  return (
    <Tile className="flex flex-col">
      <Field
        orientation="horizontal"
        // One element: the label would put gaps between the parts of the text.
        label={
          <span>
            <Highlight text={role.name ?? role.id} search={search} />
          </span>
        }
        description={role.description && <Highlight text={role.description} search={search} />}
        disabled={isAssigned}
      >
        <Checkbox checked={isAssigned || selected.has(role.id)} onCheckedChange={handleCheckedChange} />
      </Field>
      {/* At the bottom, also beside a higher tile. The tag that opens the panel lies above the label, which covers the tile. */}
      <div className="mt-auto pt-2.5 text-sm [&_button]:relative [&_button]:z-1">
        <RolePermissionCount role={role} isLabelled />
      </div>
    </Tile>
  );
}
