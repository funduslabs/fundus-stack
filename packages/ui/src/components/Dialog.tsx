import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import { DIALOG_SIZES } from "../constants/DIALOG_SIZES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDialogContentProps } from "../interfaces/IDialogContentProps.ts";
import { cn } from "../services/cn.ts";
import { IconButton } from "./IconButton.tsx";

/** The `Root` part of Radix, as `Dialog`. */
export function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>): JSX.Element {
  return <DialogPrimitive.Root {...props} />;
}

/** The `Trigger` part of Radix, as `DialogTrigger`. */
export function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>): JSX.Element {
  return <DialogPrimitive.Trigger {...props} />;
}

/** The `Close` part of Radix, as `DialogClose`. */
export function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>): JSX.Element {
  return <DialogPrimitive.Close {...props} />;
}

/**
 * A modal window. Always include a `DialogTitle`; add a `DialogDescription`
 * or pass `aria-describedby={undefined}`.
 */
export function DialogContent({
  size = "md",
  closeLabel,
  isCloseHidden = false,
  className,
  children,
  ...props
}: IDialogContentProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={DIALOG_OVERLAY_CLASSES} />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col",
          "rounded-xl border border-border bg-surface text-fg shadow-dialog outline-none",
          "data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out",
          DIALOG_SIZES[size],
          className,
        )}
        {...props}
      >
        {children}
        {!isCloseHidden && (
          <DialogPrimitive.Close asChild>
            <IconButton
              label={closeLabel ?? t("dialog.close")}
              icon={<X />}
              size="sm"
              className="absolute top-4 right-4"
            />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1 px-6 pt-6 pb-3 pr-14", className)}
      {...props}
    />
  );
}

export function DialogTitle({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Title>): JSX.Element {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg font-display font-medium tracking-display text-fg", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>): JSX.Element {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-base text-fg-muted", className)}
      {...props}
    />
  );
}

/** Scrollable main area of a dialog. */
export function DialogBody({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="dialog-body"
      className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-2", className)}
      {...props}
    />
  );
}

export function DialogFooter({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "mt-4 flex flex-col-reverse gap-2 rule-t rounded-b-xl bg-surface-sunken/60 px-6 py-4 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}
