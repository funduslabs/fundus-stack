import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react";
import { Portal } from "radix-ui";
import { Toaster as Sonner, type ToasterProps as SonnerProps, toast } from "sonner";
import { Spinner } from "./Spinner.tsx";

export type ToasterProps = Omit<SonnerProps, "toastOptions" | "icons" | "theme">;

/**
 * Renders toasts. Place once at the root of the app, then call `toast(...)`,
 * `toast.success(...)`, `toast.error(...)` or `toast.promise(...)` anywhere.
 * Portals into `document.body`, so toasts always sit at the edge of the
 * window, even when an ancestor creates a containing block (transform, filter).
 */
export function Toaster({ position = "bottom-right", ...props }: ToasterProps) {
  return (
    <Portal.Root asChild>
      <div data-slot="toaster">
        <Sonner
          position={position}
          gap={8}
          icons={{
            success: <CircleCheck className="size-4 text-success" />,
            error: <CircleX className="size-4 text-danger" />,
            warning: <TriangleAlert className="size-4 text-warning" />,
            info: <Info className="size-4 text-info" />,
            loading: <Spinner className="size-4 text-fg-muted" />,
          }}
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                "panel-sheen group flex w-(--width) items-start gap-3 rounded-lg border border-border bg-surface-raised p-4 text-base text-fg shadow-popover",
              icon: "mt-0.5 flex size-4 shrink-0 items-center justify-center",
              content: "flex min-w-0 flex-1 flex-col gap-0.5",
              title: "font-medium",
              description: "text-fg-muted",
              actionButton:
                "ml-auto inline-flex h-7 shrink-0 items-center rounded-md border border-transparent bg-accent px-2.5 text-sm font-medium text-on-accent shadow-accent hover:bg-accent-hover focus-ring",
              cancelButton:
                "inline-flex h-7 shrink-0 items-center rounded-md border border-border bg-control key-sheen px-2.5 text-sm font-medium text-fg shadow-raised hover:bg-control-hover focus-ring",
              closeButton:
                "absolute -top-1.5 -left-1.5 flex size-5 items-center justify-center rounded-full border border-border bg-control key-sheen text-fg-muted shadow-raised hover:text-fg [&_svg]:size-3",
            },
          }}
          {...props}
        />
      </div>
    </Portal.Root>
  );
}

export { toast };
