import { type JSX, useContext } from "react";
import { useDrawerFocus } from "../hooks/useDrawerFocus.ts";
import { useDrawerWidth } from "../hooks/useDrawerWidth.ts";
import type { IDrawerProps } from "../interfaces/IDrawerProps.ts";
import { AppShellContext } from "../providers/AppShellContext.ts";
import { cn } from "../services/cn.ts";
import { DrawerEdge } from "./DrawerEdge.tsx";
import { DrawerHeader } from "./DrawerHeader.tsx";
import { Sheet, SheetBody, SheetContent, SheetFooter } from "./Sheet.tsx";

/**
 * The details of an entry in a panel that slides in from the right beside the list it was chosen from. Unlike a
 * `Sheet` it leaves the page usable: a click on another entry changes what the drawer shows, and a click elsewhere
 * does not close it. In an `AppShell` it opens below the top bar. Dragging its left edge changes the width, which the
 * page can read from `--drawer-width` to make room.
 *
 * @param props See {@link IDrawerProps}.
 * @returns The panel, in a portal.
 */
export function Drawer(props: IDrawerProps): JSX.Element {
  const { open, onOpenChange, description, footer, closeLabel, className, children } = props;
  const shell = useContext(AppShellContext);
  const focus = useDrawerFocus();
  const width = useDrawerWidth(shell?.area ?? undefined, props);
  // The area of the shell is there right after the first render.
  const isReady = shell === null || shell.area !== null;
  return (
    <Sheet modal={false} open={open && isReady} onOpenChange={onOpenChange}>
      <SheetContent
        {...focus}
        {...(closeLabel === undefined ? {} : { closeLabel })}
        {...(description === undefined ? { "aria-describedby": undefined } : {})}
        container={shell?.area}
        // Below dialogs, which the content may open.
        className={cn("z-40 [--sheet-size:var(--drawer-width)]", shell !== null && "absolute", className)}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DrawerEdge {...width} />
        <DrawerHeader {...props} />
        <SheetBody>{children}</SheetBody>
        {footer !== undefined && <SheetFooter>{footer}</SheetFooter>}
      </SheetContent>
    </Sheet>
  );
}
