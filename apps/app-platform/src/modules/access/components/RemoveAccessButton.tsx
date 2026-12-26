import { IconButton } from "@fundusstack/module-sdk/components";
import { X } from "lucide-react";
import type { JSX } from "react";
import type { IRemoveAccessButtonProps } from "../interfaces/IRemoveAccessButtonProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Takes a role or permission back from a subject; waits while any removal is sent.
 *
 * @param props The row, its name and the removal.
 * @returns The button.
 */
export function RemoveAccessButton<TItem>({
  item,
  name,
  removal,
}: IRemoveAccessButtonProps<TItem>): JSX.Element {
  const t = useAccessText();
  function handleClick(): void {
    removal.remove(item);
  }
  return (
    <IconButton
      label={t("grantsRemove", { name })}
      icon={<X />}
      variant="danger-ghost"
      size="sm"
      disabled={removal.isRemoving}
      onClick={handleClick}
    />
  );
}
