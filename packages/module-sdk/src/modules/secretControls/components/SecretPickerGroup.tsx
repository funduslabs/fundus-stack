import type { JSX } from "react";
import { CommandGroup } from "../../components/components/Command.tsx";
import type { ISecretPickerGroupProps } from "../interfaces/ISecretPickerGroupProps.ts";
import { joinSecretPath } from "../services/joinSecretPath.ts";
import { SecretPickerItem } from "./SecretPickerItem.tsx";

/**
 * Secrets and folders of a `SecretPicker` under one heading.
 *
 * @param props See {@link ISecretPickerGroupProps}.
 * @returns The group, or nothing without entries.
 */
export function SecretPickerGroup({
  group,
  heading,
  entries,
  isPathShown,
  value,
  onSelect,
}: ISecretPickerGroupProps): JSX.Element | null {
  if (entries.length === 0) return null;
  return (
    <CommandGroup heading={heading}>
      {entries.map((entry) => (
        <SecretPickerItem
          key={`${entry.kind}:${joinSecretPath(entry.path, entry.name)}`}
          entry={entry}
          group={group}
          isPathShown={isPathShown}
          isSelected={entry.kind === "secret" && entry.path === value?.path && entry.name === value.name}
          onSelect={onSelect}
        />
      ))}
    </CommandGroup>
  );
}
