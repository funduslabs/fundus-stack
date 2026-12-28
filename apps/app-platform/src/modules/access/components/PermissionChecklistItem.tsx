import { Checkbox, cn, Code, Field, Highlight, Tile } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { INCLUDED_PERMISSION_CLASSES } from "../constants/INCLUDED_PERMISSION_CLASSES.ts";
import type { IPermissionChecklistItemProps } from "../interfaces/IPermissionChecklistItemProps.ts";
import { toggledSelection } from "../services/toggledSelection.ts";

/**
 * A tile with one permission as a checkbox, with the label and description of its manifest and its id.
 *
 * @param props The permission, the search to mark, the choice and whether it is locked.
 * @returns The tile.
 */
export function PermissionChecklistItem({
  permission,
  search,
  selected,
  onSelectedChange,
  isLocked,
  disabled,
}: IPermissionChecklistItemProps): JSX.Element {
  function handleCheckedChange(checked: boolean | "indeterminate"): void {
    onSelectedChange(toggledSelection(selected, permission.id, checked));
  }
  return (
    <Tile className={cn(disabled && selected.has(permission.id) && INCLUDED_PERMISSION_CLASSES)}>
      <Field
        orientation="horizontal"
        // One element: the label would put gaps between the parts of the text.
        label={
          <span>
            <Highlight text={permission.name ?? permission.id} search={search} />
          </span>
        }
        description={<ItemDescription permission={permission} search={search} />}
        disabled={disabled || isLocked}
      >
        <Checkbox
          data-permission={permission.id}
          checked={isLocked || selected.has(permission.id)}
          onCheckedChange={handleCheckedChange}
        />
      </Field>
    </Tile>
  );
}

/** What a permission allows, and its id on its own line, clear of the text above. */
function ItemDescription({
  permission,
  search,
}: Pick<IPermissionChecklistItemProps, "permission" | "search">): JSX.Element {
  const { id, description } = permission;
  return (
    <>
      {description && <Highlight text={description} search={search} />}
      <span className={description ? "mt-1.5 block" : "block"}>
        <Code>
          <Highlight text={id} search={search} />
        </Code>
      </span>
    </>
  );
}
