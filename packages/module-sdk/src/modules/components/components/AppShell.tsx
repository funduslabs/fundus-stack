import { PanelLeft } from "lucide-react";
import { type ComponentProps, type JSX, useContext } from "react";
import { useAppShellState } from "../hooks/useAppShellState.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IAppShellMainProps } from "../interfaces/IAppShellMainProps.ts";
import type { IAppShellNavigationButtonProps } from "../interfaces/IAppShellNavigationButtonProps.ts";
import type { IAppShellProps } from "../interfaces/IAppShellProps.ts";
import type { IAppShellTopBarProps } from "../interfaces/IAppShellTopBarProps.ts";
import { AppShellContext } from "../providers/AppShellContext.ts";
import { cn } from "../services/cn.ts";
import { AppShellDrawer } from "./AppShellDrawer.tsx";
import { IconButton } from "./IconButton.tsx";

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

/** The content panel of an `AppShell`, with the place of a `SaveBar` below the scrolling area. */
function AppShellMain({ hasSidebar, footerRef, children }: IAppShellMainProps): JSX.Element {
  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-hidden bg-surface",
          hasSidebar && "md:border-l md:border-border",
        )}
      >
        {children}
        <div ref={footerRef} data-slot="app-shell-footer" className="shrink-0" />
      </div>
    </main>
  );
}

/**
 * The frame of a product: navigation on the canvas, content on a panel
 * that fills the rest of the window, edge to edge, and optionally a
 * `topBar` across both and a `banner` above it. Compose the content with `AppShellHeader` and `AppShellBody`.
 *
 * @param props See {@link IAppShellProps}.
 * @returns The frame, with the sidebar, the drawer for small screens and the content panel.
 */
export function AppShell({
  banner,
  sidebar,
  topBar,
  navigationTitle,
  isMobileNavOpen,
  onMobileNavOpenChange,
  className,
  children,
  ...props
}: IAppShellProps): JSX.Element {
  const args = { sidebar, topBar, isMobileNavOpen, onMobileNavOpenChange };
  const { shell, isOpen, setFooter, setArea } = useAppShellState(args);
  return (
    <AppShellContext.Provider value={shell}>
      <div
        data-slot="app-shell"
        className={cn("surface-chassis flex h-dvh w-full flex-col overflow-hidden text-fg", className)}
        {...props}
      >
        {banner}
        {topBar}
        <div ref={setArea} className="relative flex min-h-0 flex-1 overflow-clip">
          {shell.hasSidebar && <div className="hidden w-64 shrink-0 md:flex">{sidebar}</div>}
          {shell.hasSidebar && (
            <AppShellDrawer
              sidebar={sidebar}
              navigationTitle={navigationTitle}
              isOpen={isOpen}
              onOpenChange={shell.setMobileNavOpen}
            />
          )}
          <AppShellMain hasSidebar={shell.hasSidebar} footerRef={setFooter}>
            {children}
          </AppShellMain>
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
    <div
      data-slot="app-shell-body"
      className={cn(
        // What gets the focus must not end up behind the bar that stays at the top.
        "min-h-0 flex-1 overflow-y-auto has-data-[slot=page-back-bar]:scroll-pt-14",
        className,
      )}
      {...props}
    />
  );
}
