import { PanelLeft, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { type ComponentProps, type JSX, type MouseEvent, useContext } from "react";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import { useControllableOpen } from "../hooks/useControllableOpen.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IAppShellMainProps } from "../interfaces/IAppShellMainProps.ts";
import type { IAppShellDrawerProps } from "../interfaces/IAppShellDrawerProps.ts";
import type { IAppShellNavigationButtonProps } from "../interfaces/IAppShellNavigationButtonProps.ts";
import type { IAppShellProps } from "../interfaces/IAppShellProps.ts";
import type { IAppShellTopBarProps } from "../interfaces/IAppShellTopBarProps.ts";
import { AppShellContext } from "../providers/AppShellContext.ts";
import { AppShellDrawerContext } from "../providers/AppShellDrawerContext.ts";
import { cn } from "../services/cn.ts";
import { IconButton } from "./IconButton.tsx";

/** The navigation drawer of an `AppShell` on narrow screens; choosing a link closes it. */
function AppShellDrawer({
  sidebar,
  navigationTitle,
  isOpen,
  onOpenChange,
}: IAppShellDrawerProps): JSX.Element {
  const t = useUiTranslation();
  function handleClick(event: MouseEvent<HTMLDivElement>): void {
    if (event.target instanceof Element && event.target.closest("a[href]")) onOpenChange(false);
  }
  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={cn(DIALOG_OVERLAY_CLASSES, "md:hidden")} />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onClick={handleClick}
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-72 flex-col max-w-[85vw] surface-chassis border-r border-border shadow-dialog outline-none md:hidden",
            "data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
          )}
        >
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 pr-3 pl-5">
            <DialogPrimitive.Title className="truncate text-md font-semibold text-fg">
              {navigationTitle ?? t("appShell.navigation")}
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

/** The button that opens the navigation drawer of an `AppShell` on narrow screens. */
function AppShellNavigationButton({ shell }: IAppShellNavigationButtonProps): JSX.Element {
  const t = useUiTranslation();
  function handleClick(): void {
    shell.setMobileNavOpen(true);
  }
  return (
    <IconButton
      label={t("appShell.openNavigation")}
      icon={<PanelLeft />}
      size="sm"
      className="md:hidden"
      onClick={handleClick}
    />
  );
}

/** The content panel of an `AppShell`. */
function AppShellMain({ hasSidebar, children }: IAppShellMainProps): JSX.Element {
  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-hidden bg-surface",
          hasSidebar && "md:border-l md:border-border",
        )}
      >
        {children}
      </div>
    </main>
  );
}

/**
 * The frame of a product: navigation on the canvas, content on a panel
 * that fills the rest of the window, edge to edge, and optionally a
 * `topBar` across both. Compose the content with `AppShellHeader` and `AppShellBody`.
 *
 * @param props See {@link IAppShellProps}.
 * @returns The frame, with the sidebar, the drawer for small screens and the content panel.
 */
export function AppShell({
  sidebar,
  topBar,
  navigationTitle,
  isMobileNavOpen,
  onMobileNavOpenChange,
  className,
  children,
  ...props
}: IAppShellProps): JSX.Element {
  const hasSidebar = sidebar !== undefined && sidebar !== null && sidebar !== false;
  const [isOpen, handleOpenChange] = useControllableOpen(isMobileNavOpen, onMobileNavOpenChange);

  const shell = { setMobileNavOpen: handleOpenChange, hasTopBar: topBar !== undefined, hasSidebar };
  return (
    <AppShellContext.Provider value={shell}>
      <div
        data-slot="app-shell"
        className={cn("surface-chassis flex h-dvh w-full flex-col overflow-hidden text-fg", className)}
        {...props}
      >
        {topBar}
        <div className="flex min-h-0 flex-1">
          {hasSidebar && <div className="hidden w-64 shrink-0 md:flex">{sidebar}</div>}
          {hasSidebar && (
            <AppShellDrawer
              sidebar={sidebar}
              navigationTitle={navigationTitle}
              isOpen={isOpen}
              onOpenChange={handleOpenChange}
            />
          )}
          <AppShellMain hasSidebar={hasSidebar}>{children}</AppShellMain>
        </div>
      </div>
    </AppShellContext.Provider>
  );
}

/**
 * The top bar of the content panel: title or breadcrumb on the left, actions on the right. On small screens
 * it starts with the button that opens the drawer, unless a top bar has it.
 *
 * @param props The props of a `<header>`, passed on.
 * @returns The header.
 */
export function AppShellHeader({ className, children, ...props }: ComponentProps<"header">): JSX.Element {
  const shell = useContext(AppShellContext);
  return (
    <header
      data-slot="app-shell-header"
      className={cn("rule-b flex h-13 shrink-0 items-center gap-2 px-4 md:px-5", className)}
      {...props}
    >
      {shell && shell.hasSidebar && !shell.hasTopBar && <AppShellNavigationButton shell={shell} />}
      {children}
    </header>
  );
}

/**
 * The bar across the whole window, the `topBar` of an `AppShell`: what
 * belongs to the app rather than to a page, with `center` centred in the
 * window whatever the sides hold. Flat: the canvas and a hairline below.
 *
 * @param props See {@link IAppShellTopBarProps}.
 * @returns The bar.
 */
export function AppShellTopBar({
  start,
  center,
  end,
  className,
  ...props
}: IAppShellTopBarProps): JSX.Element {
  const shell = useContext(AppShellContext);
  return (
    <header
      data-slot="app-shell-top-bar"
      className={cn(
        // On narrow screens the middle shrinks to its content (e.g. a search icon) next to the end, and the start takes the rest.
        // Wider, the sides keep their content's width: the middle is centred while there is room, else it moves aside.
        "rule-b grid h-12 shrink-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-3 select-none sm:grid-cols-[minmax(max-content,1fr)_minmax(0,32rem)_minmax(max-content,1fr)] sm:gap-3",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-2">
        {shell?.hasSidebar && <AppShellNavigationButton shell={shell} />}
        {start}
      </div>
      <div className="flex min-w-0 justify-center">{center}</div>
      <div className="flex min-w-0 items-center justify-end gap-2">{end}</div>
    </header>
  );
}

/**
 * The scrolling area of the content panel.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The scrolling area.
 */
export function AppShellBody({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div data-slot="app-shell-body" className={cn("min-h-0 flex-1 overflow-y-auto", className)} {...props} />
  );
}
