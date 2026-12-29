import { EllipsisVertical } from "lucide-react";
import { type JSX, type MouseEvent, useRef } from "react";
import { useActionAfterClose } from "../hooks/useActionAfterClose.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IRowMenuProps } from "../interfaces/IRowMenuProps.ts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./DropdownMenu.tsx";
import { IconButton } from "./IconButton.tsx";
import { RowActionItems } from "./RowActionItems.tsx";

/**
 * The button at the end of a row that opens the row's actions. A
 * `DataTable` with `getRowActions` has it already; lists place it
 * themselves, together with `RowContextMenu`.
 *
 * @param props See {@link IRowMenuProps}.
 * @returns The button with its menu, or nothing without actions.
 */
export function RowMenu({ label, actions, onOpenChange, className }: IRowMenuProps): JSX.Element | null {
  const t = useUiTranslation();
  const button = useRef<HTMLButtonElement>(null);
  const { choose, handleCloseAutoFocus } = useActionAfterClose(() => button.current);
  if (actions.length === 0) return null;
  return (
    <DropdownMenu {...(onOpenChange ? { onOpenChange } : {})}>
      <DropdownMenuTrigger asChild>
        <IconButton
          ref={button}
          size="sm"
          className={className}
          label={t("dataTable.rowActions", { row: label })}
          icon={<EllipsisVertical />}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        onContextMenu={handleContextMenu}
        onCloseAutoFocus={handleCloseAutoFocus}
      >
        <RowActionItems
          actions={actions}
          onChoose={choose}
          item={DropdownMenuItem}
          separator={DropdownMenuSeparator}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Keeps a right click in the open menu from the row: React passes it on, and
 * the row would open its own menu on top.
 *
 * @param event The right click.
 */
function handleContextMenu(event: MouseEvent): void {
  event.stopPropagation();
}
