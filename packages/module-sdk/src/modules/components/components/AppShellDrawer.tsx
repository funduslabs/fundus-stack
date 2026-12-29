import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { JSX, MouseEvent } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IAppShellDrawerProps } from "../interfaces/IAppShellDrawerProps.ts";
import { AppShellDrawerContext } from "../providers/AppShellDrawerContext.ts";
import { cn } from "../services/cn.ts";
import { IconButton } from "./IconButton.tsx";

/**
 * The navigation drawer of an `AppShell` on narrow screens; choosing a link closes it.
 *
 * @param props See {@link IAppShellDrawerProps}.
 * @returns The drawer, in a portal.
 */
export function AppShellDrawer({
  sidebar,
  navigationTitle,
  isOpen,
  onOpenChange,
}: IAppShellDrawerProps): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  const t = useUiTranslation();
  function handleClick(event: MouseEvent<HTMLDivElement>): void {
    if (event.target instanceof Element && event.target.closest("a[href]")) onOpenChange(false);
  }
  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={cn(DIALOG_OVERLAY_CLASSES, "md:hidden")} />
        <DialogPrimitive.Content
          {...neverRecordMark}
          aria-describedby={undefined}
          onClick={handleClick}
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-72 flex-col max-w-[85vw] surface-chassis border-r border-border shadow-dialog outline-none md:hidden",
            "data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
          )}
        >
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 pr-3 pl-5">
            <DialogPrimitive.Title className="truncate text-md font-semibold text-fg">
              {navigationTitle ?? t.fixed("appShell.navigation")}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <IconButton label={t("appShell.closeNavigation")} icon={<X />} size="sm" />
            </DialogPrimitive.Close>
          </div>
          <div className="flex min-h-0 flex-1">
            <AppShellDrawerContext.Provider value={true}>{sidebar}</AppShellDrawerContext.Provider>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
