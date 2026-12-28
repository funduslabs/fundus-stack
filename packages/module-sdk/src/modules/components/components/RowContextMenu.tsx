import { type JSX, useRef } from "react";
import { useActionAfterClose } from "../hooks/useActionAfterClose.ts";
import type { IRowContextMenuProps } from "../interfaces/IRowContextMenuProps.ts";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./ContextMenu.tsx";
import { RowActionItems } from "./RowActionItems.tsx";

/**
 * Opens the actions of a row on a right click or a long press. A
 * `DataTable` with `getRowActions` has it already.
 *
 * @param props See {@link IRowContextMenuProps}.
 * @returns The row with its menu, or the row alone without actions.
 */
export function RowContextMenu({ actions, onOpenChange, children }: IRowContextMenuProps): JSX.Element {
  const row = useRef<HTMLSpanElement>(null);
  const { choose, handleCloseAutoFocus } = useActionAfterClose(
    () => row.current?.querySelector<HTMLElement>("[aria-haspopup=menu]") ?? null,
  );
  if (actions.length === 0) return <>{children}</>;
  return (
    <ContextMenu {...(onOpenChange ? { onOpenChange } : {})}>
      <ContextMenuTrigger ref={row} asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent onCloseAutoFocus={handleCloseAutoFocus}>
        <RowActionItems
          actions={actions}
          onChoose={choose}
          item={ContextMenuItem}
          separator={ContextMenuSeparator}
        />
      </ContextMenuContent>
    </ContextMenu>
  );
}
