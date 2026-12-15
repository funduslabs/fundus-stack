import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import type { IAlertDialogActionProps } from "../interfaces/IAlertDialogActionProps.ts";
import { buttonVariants } from "../services/buttonVariants.ts";
import { cn } from "../services/cn.ts";

/** The `Root` part of Radix, as `AlertDialog`. */
export function AlertDialog(props: ComponentProps<typeof AlertDialogPrimitive.Root>): JSX.Element {
  return <AlertDialogPrimitive.Root {...props} />;
}

/** The `Trigger` part of Radix, as `AlertDialogTrigger`. */
export function AlertDialogTrigger(props: ComponentProps<typeof AlertDialogPrimitive.Trigger>): JSX.Element {
  return <AlertDialogPrimitive.Trigger {...props} />;
}

/**
 * A confirmation that interrupts the user, e.g. before deleting something.
 * Cannot be dismissed by clicking outside; the user must choose.
 */
export function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Content>): JSX.Element {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className={DIALOG_OVERLAY_CLASSES} />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto",
          "rounded-xl border border-border bg-surface text-fg shadow-dialog outline-none",
          "data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out",
          className,
        )}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
}

export function AlertDialogHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("flex flex-col gap-1.5 px-6 pt-6 pb-2", className)} {...props} />;
}

export function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Title>): JSX.Element {
  return (
    <AlertDialogPrimitive.Title
      className={cn("text-lg font-display font-medium tracking-display text-fg", className)}
      {...props}
    />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>): JSX.Element {
  return <AlertDialogPrimitive.Description className={cn("text-base text-fg-muted", className)} {...props} />;
}

export function AlertDialogFooter({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn("flex flex-col-reverse gap-2 px-6 pt-4 pb-6 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

export function AlertDialogAction({
  variant = "primary",
  className,
  ...props
}: IAlertDialogActionProps): JSX.Element {
  return <AlertDialogPrimitive.Action className={cn(buttonVariants({ variant }), className)} {...props} />;
}

export function AlertDialogCancel({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Cancel>): JSX.Element {
  return (
    <AlertDialogPrimitive.Cancel
      className={cn(buttonVariants({ variant: "secondary" }), className)}
      {...props}
    />
  );
}
