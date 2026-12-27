import { Portal, Toast as ToastPrimitive } from "radix-ui";
import { type ReactNode, useSyncExternalStore } from "react";
import { useToastStore } from "../clients/useToastStore.ts";
import { TOAST_POSITIONS } from "../constants/TOAST_POSITIONS.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IToasterProps } from "../interfaces/IToasterProps.ts";
import { cn } from "../services/cn.ts";
import { ToastCard } from "./ToastCard.tsx";

/**
 * Renders toasts. Place once at the root of the app, then call `toast(...)`
 * (with a `variant` such as `success` or `error`) or `toastPromise(...)` anywhere.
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
  const store = useToastStore();
  const toasts = useSyncExternalStore(store.subscribe, store.read, store.read);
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
