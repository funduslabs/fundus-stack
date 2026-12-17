import { IconButton } from "@fundusstack/ui";
import { X } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRemoveAccessButtonProps } from "../interfaces/IRemoveAccessButtonProps.ts";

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
  const { i18n } = useHost();
  function handleClick(): void {
    removal.remove(item);
  }
  return (
    <IconButton
      label={i18n.t("orgAccess.grants.remove", { name })}
      icon={<X />}
      variant="danger-ghost"
      size="sm"
      disabled={removal.isRemoving}
      onClick={handleClick}
    />
  );
}
