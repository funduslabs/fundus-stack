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
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export interface AppShellProps extends ComponentProps<"div"> {
  /** Usually a `Sidebar`. Static on wide screens, a drawer on small ones. */
  sidebar: ReactNode;
  /** Controls the mobile drawer; uncontrolled when omitted. */
  mobileNavOpen?: boolean;
  onMobileNavOpenChange?: (open: boolean) => void;
  labels?: Partial<AppShellLabels>;
}

/**
 * The frame of a product: navigation on the canvas, content on an inset
 * panel. Compose the content with `AppShellHeader` and `AppShellBody`.
 */
export function AppShell({
  sidebar,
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
    <AppShellContext.Provider value={{ setMobileNavOpen: setOpen, labels }}>
      <div
        data-slot="app-shell"
        className={cn("flex h-dvh w-full overflow-hidden bg-canvas text-fg", className)}
        {...props}
      >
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
                "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] border-r border-border bg-canvas shadow-dialog outline-none md:hidden",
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

        <main className="flex min-w-0 flex-1 flex-col md:py-2 md:pr-2">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-surface shadow-card md:rounded-xl md:border md:border-border">
            {children}
          </div>
        </main>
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
      className={cn(
        "flex h-13 shrink-0 items-center gap-2 border-b border-border-subtle px-4 md:px-5",
        className,
      )}
      {...props}
    >
      {shell && (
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

/** The scrolling area of the content panel. */
export function AppShellBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="app-shell-body" className={cn("min-h-0 flex-1 overflow-y-auto", className)} {...props} />
  );
}
