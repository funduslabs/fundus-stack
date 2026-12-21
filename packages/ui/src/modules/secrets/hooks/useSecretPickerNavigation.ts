import type { KeyboardEvent } from "react";
import type { ISecretPickerEntry } from "../interfaces/ISecretPickerEntry.ts";
import type { ISecretPickerNavigation } from "../interfaces/ISecretPickerNavigation.ts";
import type { ISecretPickerProps } from "../interfaces/ISecretPickerProps.ts";
import { joinSecretPath } from "../services/joinSecretPath.ts";
import { parentSecretPath } from "../services/parentSecretPath.ts";

/**
 * How a `SecretPicker` responds to the user: Enter or a click on a folder
 * opens it, on a secret chooses it, and Backspace in the empty search goes
 * up a level.
 *
 * @param props The props of the picker.
 * @returns The handlers of its items and its search field.
 */
export function useSecretPickerNavigation({
  path,
  search,
  onPathChange,
  onSearchChange,
  onSelect,
}: ISecretPickerProps): ISecretPickerNavigation {
  function handleEntrySelect(entry: ISecretPickerEntry): void {
    if (entry.kind === "secret") {
      onSelect(entry);
      return;
    }
    if (search !== "") onSearchChange("");
    onPathChange(joinSecretPath(entry.path, entry.name));
  }
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key !== "Backspace" || search !== "" || path === "/") return;
    event.preventDefault();
    onPathChange(parentSecretPath(path));
  }
  return { handleEntrySelect, handleKeyDown };
}
