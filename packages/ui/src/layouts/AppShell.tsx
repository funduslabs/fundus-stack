import { PanelLeft, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { type ComponentProps, createContext, type JSX, type ReactNode, useContext, useState } from "react";
import { overlayClasses } from "../components/Dialog.tsx";
import { IconButton } from "../components/IconButton.tsx";
import { cn } from "../lib/cn.ts";

interface AppShellLabels {
  /** Name of the mobile navigation drawer. */
  navigation: string;
  /** Button that opens the drawer on small screens. */
  openNavigation: string;
  /** Button that closes the drawer. */
  closeNavigation: string;
}

const defaultLabels: AppShellLabels = {
  navigation: "Navigation",
  openNavigation: "Open navigation",
  closeNavigation: "Close navigation",
};

interface AppShellContextValue {
  setMobileNavOpen: (open: boolean) => void;
  labels: AppShellLabels;
  /** Whether a top bar holds the drawer's button, so the content header does not. */
  hasTopBar: boolean;
  /** Whether there is a sidebar, and so a drawer to open at all. */
  hasSidebar: boolean;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

const AppShellDrawerContext = createContext(false);

/** Whether the sidebar renders in the mobile drawer, which has a title and a close button of its own. */
export function useInAppShellDrawer(): boolean {
  return useContext(AppShellDrawerContext);
}

export interface AppShellProps extends ComponentProps<"div"> {
  /**
   * Usually a `Sidebar`. Static on wide screens, a drawer on small ones.
   * Without one, e.g. on a page with nothing to navigate, the content fills
   * the whole width and there is no drawer to open.
   */
  sidebar?: ReactNode;
  /** Usually an `AppShellTopBar`: one bar across the whole window, above sidebar and content. */
  topBar?: ReactNode;
  /** Title at the top of the mobile drawer, e.g. the current area; `labels.navigation` by default. */
  navigationTitle?: ReactNode;
  /** Controls the mobile drawer; uncontrolled when omitted. */
  mobileNavOpen?: boolean;
  onMobileNavOpenChange?: (open: boolean) => void;
  labels?: Partial<AppShellLabels>;
}

/**
 * The frame of a product: navigation on the canvas, content on a panel
 * that fills the rest of the window, edge to edge, and optionally a
 * `topBar` across both. Compose the content with `AppShellHeader` and `AppShellBody`.
 */
export function AppShell({
  sidebar,
  topBar,
  navigationTitle,
  mobileNavOpen,
  onMobileNavOpenChange,
  labels: labelOverrides,
  className,
  children,
  ...props
}: AppShellProps): JSX.Element {
  const labels = { ...defaultLabels, ...labelOverrides };
  const hasSidebar = sidebar !== undefined && sidebar !== null && sidebar !== false;
  const [internalOpen, setInternalOpen] = useState(false);
  const open = mobileNavOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onMobileNavOpenChange?.(next);
  };

  return (
    <AppShellContext.Provider
      value={{ setMobileNavOpen: setOpen, labels, hasTopBar: topBar !== undefined, hasSidebar }}
    >
      <div
        data-slot="app-shell"
        className={cn("surface-chassis flex h-dvh w-full flex-col overflow-hidden text-fg", className)}
        {...props}
      >
        {topBar}
        <div className="flex min-h-0 flex-1">
          {hasSidebar && <div className="hidden w-64 shrink-0 md:flex">{sidebar}</div>}

          {hasSidebar && (
            <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className={cn(overlayClasses, "md:hidden")} />
                <DialogPrimitive.Content
                  aria-describedby={undefined}
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("a[href]")) setOpen(false);
                  }}
                  className={cn(
                    "fixed inset-y-0 left-0 z-50 flex w-72 flex-col max-w-[85vw] surface-chassis border-r border-border shadow-dialog outline-none md:hidden",
                    "data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
                  )}
                >
                  <div className="flex h-12 shrink-0 items-center justify-between gap-2 pr-3 pl-5">
                    <DialogPrimitive.Title className="truncate text-md font-semibold text-fg">
                      {navigationTitle ?? labels.navigation}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Close asChild>
                      <IconButton label={labels.closeNavigation} icon={<X />} size="sm" />
                    </DialogPrimitive.Close>
                  </div>
                  <div className="flex min-h-0 flex-1">
                    <AppShellDrawerContext.Provider value={true}>{sidebar}</AppShellDrawerContext.Provider>
                  </div>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
          )}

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
        </div>
      </div>
    </AppShellContext.Provider>
  );
}

/** The top bar of the content panel: title or breadcrumb on the left, actions on the right. */
export function AppShellHeader({ className, children, ...props }: ComponentProps<"header">): JSX.Element {
  const shell = useContext(AppShellContext);
  return (
    <header
      data-slot="app-shell-header"
      className={cn("rule-b flex h-13 shrink-0 items-center gap-2 px-4 md:px-5", className)}
      {...props}
    >
      {shell && shell.hasSidebar && !shell.hasTopBar && (
        <IconButton
          label={shell.labels.openNavigation}
          icon={<PanelLeft />}
          size="sm"
          className="md:hidden"
          onClick={() => shell.setMobileNavOpen(true)}
        />
      )}
      {children}
    </header>
  );
}

export interface AppShellTopBarProps extends Omit<ComponentProps<"header">, "children"> {
  /** On the left, after the drawer's button on small screens: e.g. the product or a breadcrumb. */
  start?: ReactNode;
  /** In the middle of the window, e.g. a `CommandMenuTrigger`. */
  center?: ReactNode;
  /** On the right, e.g. the user menu. */
  end?: ReactNode;
}

/**
 * The bar across the whole window, the `topBar` of an `AppShell`: what
 * belongs to the app rather than to a page, with `center` centred in the
 * window whatever the sides hold. Flat: the canvas and a hairline below.
 */
export function AppShellTopBar({
  start,
  center,
  end,
  className,
  ...props
}: AppShellTopBarProps): JSX.Element {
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
        {shell?.hasSidebar && (
          <IconButton
            label={shell.labels.openNavigation}
            icon={<PanelLeft />}
            size="sm"
            className="md:hidden"
            onClick={() => shell.setMobileNavOpen(true)}
          />
        )}
        {start}
      </div>
      <div className="flex min-w-0 justify-center">{center}</div>
      <div className="flex min-w-0 items-center justify-end gap-2">{end}</div>
    </header>
  );
}

/** The scrolling area of the content panel. */
export function AppShellBody({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div data-slot="app-shell-body" className={cn("min-h-0 flex-1 overflow-y-auto", className)} {...props} />
  );
}

export interface AppShellTopBarItemProps extends ComponentProps<"button"> {
  /** `label` for text, e.g. a product switcher; `round` for an avatar. */
  shape?: "label" | "round";
}

/**
 * A button of the top bar, usually the trigger of a menu
 * (`<DropdownMenuTrigger asChild>`). Pressed, only its inside shrinks and
 * darkens: the button keeps its size, so a menu placed against it while it
 * is pressed does not end up beside it once it is released.
 */
export function AppShellTopBarItem({
  shape = "label",
  className,
  children,
  ...props
}: AppShellTopBarItemProps): JSX.Element {
  return (
    <button
      type="button"
      data-slot="app-shell-top-bar-item"
      className={cn(
        "group/item flex min-w-0 shrink-0 text-start text-base focus-ring",
        shape === "label" ? "h-8 rounded-md" : "rounded-full",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2 rounded-[inherit] transition-[background-color,opacity,scale] duration-100",
          shape === "label"
            ? "px-1.5 group-hover/item:bg-hover group-active/item:scale-[0.985] group-active/item:bg-active"
            : "group-active/item:scale-[0.97] group-active/item:opacity-80",
        )}
      >
        {children}
      </span>
    </button>
  );
}
