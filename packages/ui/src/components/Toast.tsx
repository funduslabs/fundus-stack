import { Portal, Toast as ToastPrimitive } from "radix-ui";
import { type ReactNode, useSyncExternalStore } from "react";
import { TOAST_POSITIONS } from "../constants/TOAST_POSITIONS.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IToasterProps } from "../interfaces/IToasterProps.ts";
import { cn } from "../services/cn.ts";
import { toastStore } from "../services/toastStore.ts";
import { ToastCard } from "./ToastCard.tsx";

/**
 * Renders toasts. Place once at the root of the app, then call `toast(...)`,
 * `toast.success(...)`, `toast.error(...)` or `toast.promise(...)` anywhere.
 * Portals into `document.body`, so toasts always sit at the edge of the
 * window, even when an ancestor creates a containing block (transform, filter).
 *
 * @param props See {@link IToasterProps}.
 * @returns The toasts of the page.
 */
export function Toaster({
  position = "top-right",
  duration = 4000,
  label,
  listLabel,
}: IToasterProps): ReactNode {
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
              TOAST_POSITIONS[position],
            )}
          />
        </div>
      </Portal.Root>
    </ToastPrimitive.Provider>
  );
}
