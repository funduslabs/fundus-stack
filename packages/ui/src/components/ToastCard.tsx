import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react";
import { Toast as ToastPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import type { IToast } from "../interfaces/IToast.ts";
import { toastStore } from "../services/toastStore.ts";
import { Button } from "./Button.tsx";
import { Spinner } from "./Spinner.tsx";

const icons: Record<IToast["variant"], ReactNode> = {
  default: null,
  success: <CircleCheck className="size-4 text-success" />,
  error: <CircleX className="size-4 text-danger" />,
  warning: <TriangleAlert className="size-4 text-warning" />,
  info: <Info className="size-4 text-info" />,
  loading: <Spinner className="size-4 text-fg-muted" />,
};

/** Props of {@link ToastCard}. */
export interface IToastCardProps {
  /** The toast to render. */
  readonly toast: IToast;
}

/**
 * One toast of the `Toaster`.
 *
 * @param props See {@link IToastCardProps}.
 * @returns The list item of the toast.
 */
export function ToastCard({ toast }: IToastCardProps): ReactNode {
  const { id, title, description, action, variant, duration, isOpen } = toast;
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      open={isOpen}
      // Radix treats a missing duration as "the Toaster's".
      {...(duration !== undefined && { duration })}
      onOpenChange={function handleOpenChange(open) {
        if (!open) toastStore.close(id);
      }}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-lg border border-border bg-surface-raised p-4 text-base text-fg shadow-popover focus-ring data-[state=closed]:animate-fade-out data-[state=open]:animate-pop-in data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x) data-[swipe=end]:animate-fade-out data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)"
    >
      {icons[variant] && (
        <span aria-hidden="true" className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
          {icons[variant]}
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
