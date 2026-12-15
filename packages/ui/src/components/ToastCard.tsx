import { Toast as ToastPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import type { IToastCardProps } from "../interfaces/IToastCardProps.ts";
import { useToastStore } from "../clients/useToastStore.ts";
import { TOAST_ICONS } from "../constants/TOAST_ICONS.ts";
import { cn } from "../services/cn.ts";
import { Button } from "./Button.tsx";

/**
 * One toast of the `Toaster`.
 *
 * @param props See {@link IToastCardProps}.
 * @returns The list item of the toast.
 */
export function ToastCard({ toast }: IToastCardProps): ReactNode {
  const { id, title, description, action, variant, duration, isOpen } = toast;
  const icon = TOAST_ICONS[variant];
  function handleOpenChange(isNowOpen: boolean): void {
    if (!isNowOpen) useToastStore().close(id);
  }
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      open={isOpen}
      // Radix treats a missing duration as "the Toaster's".
      {...(duration !== undefined && { duration })}
      onOpenChange={handleOpenChange}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-lg border border-border bg-surface-raised p-4 text-base text-fg shadow-popover focus-ring data-[state=closed]:animate-fade-out data-[state=open]:animate-pop-in data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x) data-[swipe=end]:animate-fade-out data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)"
    >
      {icon && (
        <span aria-hidden="true" className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
          <icon.Icon className={cn("size-4", icon.className)} />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <ToastPrimitive.Title className="font-medium">{title}</ToastPrimitive.Title>
        {description && (
          <ToastPrimitive.Description className="text-fg-muted">{description}</ToastPrimitive.Description>
        )}
      </div>
      {action && (
        <ToastPrimitive.Action asChild altText={action.label}>
          <Button variant="primary" size="sm" className="h-7" onClick={action.onClick}>
            {action.label}
          </Button>
        </ToastPrimitive.Action>
      )}
    </ToastPrimitive.Root>
  );
}
