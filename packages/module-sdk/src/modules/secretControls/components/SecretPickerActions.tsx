import { CornerLeftUp, Plus } from "lucide-react";
import type { JSX } from "react";
import { CommandGroup, CommandItem } from "../../components/components/Command.tsx";
import { Kbd } from "../../components/components/Kbd.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretPickerActionsProps } from "../interfaces/ISecretPickerActionsProps.ts";
import { parentSecretPath } from "../services/parentSecretPath.ts";

/**
 * The actions of a `SecretPicker` below its entries: up to the parent folder
 * (Backspace in the empty search does the same) and "Create new secret here".
 *
 * @param props See {@link ISecretPickerActionsProps}.
 * @returns The group of actions, or nothing without one.
 */
export function SecretPickerActions({
  path,
  canGoUp,
  canCreate,
  onPathChange,
  onCreate,
}: ISecretPickerActionsProps): JSX.Element | null {
  const t = useUiTranslation();
  if (!canGoUp && !canCreate) return null;
  function handleUp(): void {
    onPathChange(parentSecretPath(path));
  }
  function handleCreate(): void {
    onCreate?.(path);
  }
  return (
    <CommandGroup heading={t.fixed("secretPicker.actions")}>
      {canGoUp && (
        <CommandItem value="action:up" onSelect={handleUp}>
          <CornerLeftUp aria-hidden="true" />
          <span className="flex-1">{t.fixed("secretPicker.up")}</span>
          <Kbd aria-hidden="true">{t.fixed("secretPicker.keyBackspace")}</Kbd>
        </CommandItem>
      )}
      {canCreate && (
        <CommandItem value="action:create" onSelect={handleCreate}>
          <Plus aria-hidden="true" />
          <span className="flex-1">{t.fixed("secretPicker.create")}</span>
        </CommandItem>
      )}
    </CommandGroup>
  );
}
