import { Check, ChevronRight, Folder, LockKeyhole } from "lucide-react";
import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { CommandItem } from "../../components/components/Command.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { cn } from "../../components/services/cn.ts";
import type { ISecretPickerItemProps } from "../interfaces/ISecretPickerItemProps.ts";
import { joinSecretPath } from "../services/joinSecretPath.ts";
import { SecretPath } from "./SecretPath.tsx";

/**
 * A secret or folder in a `SecretPicker`: Enter or a click chooses the secret or opens the folder.
 *
 * @param props See {@link ISecretPickerItemProps}.
 * @returns The item.
 */
export function SecretPickerItem({
  entry,
  group,
  isPathShown,
  isSelected,
  onSelect,
}: ISecretPickerItemProps): JSX.Element {
  const t = useUiTranslation();
  const isFolder = entry.kind === "folder";
  const isBindable = entry.isBindable !== false;
  const Icon = isFolder ? Folder : LockKeyhole;
  function handleSelect(): void {
    onSelect(entry);
  }
  return (
    <CommandItem
      value={`${group}:${entry.kind}:${joinSecretPath(entry.path, entry.name)}`}
      disabled={!isBindable}
      onSelect={handleSelect}
      data-kind={entry.kind}
    >
      <Icon aria-hidden="true" />
      {isPathShown ? (
        <SecretPath path={entry.path} name={entry.name} className="flex-1" />
      ) : (
        <span className={cn("min-w-0 flex-1 truncate font-mono", !isFolder && "font-semibold")}>
          {entry.name}
        </span>
      )}
      {entry.sourceLabel !== undefined && <Badge tone="external">{entry.sourceLabel}</Badge>}
      {!isBindable && <Badge tone="warning">{t.fixed("secretPicker.notBindable")}</Badge>}
      {isFolder && <ChevronRight aria-hidden="true" />}
      {!isFolder && <Check aria-hidden="true" className={cn("text-fg!", !isSelected && "opacity-0")} />}
    </CommandItem>
  );
}
