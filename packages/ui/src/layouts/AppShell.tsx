import { PanelLeft } from "lucide-react";
import { Dialog as DialogPrimitive, VisuallyHidden } from "radix-ui";
import { type ComponentProps, createContext, type ReactNode, useContext, useState } from "react";
import { overlayClasses } from "../components/Dialog.tsx";
import { IconButton } from "../components/IconButton.tsx";
import { cn } from "../lib/cn.ts";

interface AppShellLabels {
  /** Name of the mobile navigation drawer. */
  navigation: string;
  /** Button that opens the drawer on small screens. */
  openNavigation: string;
}

const defaultLabels: AppShellLabels = { navigation: "Navigation", openNavigation: "Open navigation" };

interface AppShellContextValue {
  setMobileNavOpen: (open: boolean) => void;
  labels: AppShellLabels;
  /** Whether a top bar holds the drawer's button, so the content header does not. */
  hasTopBar: boolean;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export interface AppShellProps extends ComponentProps<"div"> {
  /** Usually a `Sidebar`. Static on wide screens, a drawer on small ones. */
  sidebar: ReactNode;
  /** Usually an `AppShellTopBar`: one bar across the whole window, above sidebar and content. */
  topBar?: ReactNode;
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
  mobileNavOpen,
  onMobileNavOpenChange,
  labels: labelOverrides,
  className,
  children,
  ...props
}: AppShellProps) {
  const labels = { ...defaultLabels, ...labelOverrides };
  const [internalOpen, setInternalOpen] = useState(false);
  const open = mobileNavOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onMobileNavOpenChange?.(next);
  };

  return (
    <AppShellContext.Provider value={{ setMobileNavOpen: setOpen, labels, hasTopBar: topBar !== undefined }}>
      <div
        data-slot="app-shell"
        className={cn("surface-chassis flex h-dvh w-full flex-col overflow-hidden text-fg", className)}
        {...props}
      >
        {topBar}
        <div className="flex min-h-0 flex-1">
          <div className="hidden w-64 shrink-0 md:flex">{sidebar}</div>

          <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className={cn(overlayClasses, "md:hidden")} />
              <DialogPrimitive.Content
                aria-describedby={undefined}
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest("a[href]")) setOpen(false);
                }}
                className={cn(
                  "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] surface-chassis border-r border-border shadow-dialog outline-none md:hidden",
                  "data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
                )}
              >
                <VisuallyHidden.Root>
                  <DialogPrimitive.Title>{labels.navigation}</DialogPrimitive.Title>
                </VisuallyHidden.Root>
                {sidebar}
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>

          <main className="flex min-w-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-surface md:border-l md:border-border">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AppShellContext.Provider>
  );
}

/** The top bar of the content panel: title or breadcrumb on the left, actions on the right. */
export function AppShellHeader({ className, children, ...props }: ComponentProps<"header">) {
  const shell = useContext(AppShellContext);
  return (
    <header
      data-slot="app-shell-header"
      className={cn("rule-b flex h-13 shrink-0 items-center gap-2 px-4 md:px-5", className)}
      {...props}
    >
      {shell && !shell.hasTopBar && (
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
export function AppShellTopBar({ start, center, end, className, ...props }: AppShellTopBarProps) {
  const shell = useContext(AppShellContext);
  return (
    <header
      data-slot="app-shell-top-bar"
      className={cn(
        "rule-b grid h-12 shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,32rem)_minmax(0,1fr)] items-center gap-3 px-3",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-2">
        {shell && (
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
export function AppShellBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="app-shell-body" className={cn("min-h-0 flex-1 overflow-y-auto", className)} {...props} />
  );
}
