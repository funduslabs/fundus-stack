import { Portal, Toast as ToastPrimitive } from "radix-ui";
import { type ReactNode, useSyncExternalStore } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { cn } from "../services/cn.ts";
import { toastStore } from "../services/toastStore.ts";
import { ToastCard } from "./ToastCard.tsx";

const positions = {
  "top-left": "top-0 left-0",
  "top-center": "top-0 left-1/2 -translate-x-1/2",
  "top-right": "top-0 right-0",
  "bottom-left": "bottom-0 left-0 flex-col-reverse",
  "bottom-center": "bottom-0 left-1/2 -translate-x-1/2 flex-col-reverse",
  "bottom-right": "right-0 bottom-0 flex-col-reverse",
} as const;

/** Props of {@link Toaster}. */
export interface ToasterProps {
  /** The corner or edge of the window the toasts stack at. */
  readonly position?: keyof typeof positions;
  /** Milliseconds a toast stays open unless it says otherwise. */
  readonly duration?: number;
  /** Word screen readers hear before the text of a toast; "Notification" in the page's language by default. */
  readonly label?: string;
  /** Accessible name of the list of toasts; `{hotkey}` is the key that focuses it. Translated by default. */
  readonly listLabel?: string;
}

/**
 * Renders toasts. Place once at the root of the app, then call `toast(...)`,
 * `toast.success(...)`, `toast.error(...)` or `toast.promise(...)` anywhere.
 * Portals into `document.body`, so toasts always sit at the edge of the
 * window, even when an ancestor creates a containing block (transform, filter).
 *
 * @param props See {@link ToasterProps}.
 * @returns The toasts of the page.
 */
export function Toaster({
  position = "top-right",
  duration = 4000,
  label,
  listLabel,
}: ToasterProps): ReactNode {
  const t = useUiTranslation();
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.read, toastStore.read);
  return (
    <ToastPrimitive.Provider duration={duration} label={label ?? t("toaster.label")}>
      {toasts.map((entry) => (
        <ToastCard key={entry.id} toast={entry} />
      ))}
      <Portal.Root asChild>
        <div data-slot="toaster">
          <ToastPrimitive.Viewport
            label={listLabel ?? t("toaster.list")}
            className={cn(
              "fixed z-[100] flex max-h-dvh w-full max-w-sm flex-col gap-2 p-4 outline-none",
              positions[position],
            )}
          />
        </div>
      </Portal.Root>
    </ToastPrimitive.Provider>
  );
}
