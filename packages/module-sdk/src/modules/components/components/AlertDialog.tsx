import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import type { IAlertDialogActionProps } from "../interfaces/IAlertDialogActionProps.ts";
import { buttonVariants } from "../services/buttonVariants.ts";
import { cn } from "../services/cn.ts";

/**
 * Holds the state of a confirmation dialog; renders the Radix `AlertDialog.Root`.
 *
 * @param props The props of the Radix `AlertDialog.Root`, passed on.
 * @returns The root of the dialog.
 */
export function AlertDialog(props: ComponentProps<typeof AlertDialogPrimitive.Root>): JSX.Element {
  return <AlertDialogPrimitive.Root {...props} />;
}

/**
 * Opens the confirmation dialog when clicked; renders the Radix `AlertDialog.Trigger`.
 *
 * @param props The props of the Radix `AlertDialog.Trigger`, passed on.
 * @returns The trigger.
 */
export function AlertDialogTrigger(props: ComponentProps<typeof AlertDialogPrimitive.Trigger>): JSX.Element {
  return <AlertDialogPrimitive.Trigger data-opens="modal" {...props} />;
}

/**
 * A confirmation that interrupts the user, e.g. before deleting something.
 * Cannot be dismissed by clicking outside; the user must choose.
 *
 * @param props The props of the Radix `AlertDialog.Content`, passed on.
 * @returns The panel and the backdrop, in a portal.
 */
export function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Content>): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className={DIALOG_OVERLAY_CLASSES} />
      <AlertDialogPrimitive.Content
        {...neverRecordMark}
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

/**
 * The top of a confirmation dialog, for its title and description.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The header.
 */
export function AlertDialogHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("flex flex-col gap-1.5 px-6 pt-6 pb-2", className)} {...props} />;
}

/**
 * The question the confirmation dialog asks, e.g. "Delete this user?"; its accessible name.
 *
 * @param props The props of the Radix `AlertDialog.Title`, passed on.
 * @returns The title.
 */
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

/**
 * What happens if the user confirms; the dialog's accessible description.
 *
 * @param props The props of the Radix `AlertDialog.Description`, passed on.
 * @returns The description.
 */
export function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>): JSX.Element {
  return <AlertDialogPrimitive.Description className={cn("text-base text-fg-muted", className)} {...props} />;
}

/**
 * The bottom of a confirmation dialog, for its buttons: stacked on small screens, in a row on the right
 * otherwise.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The footer.
 */
export function AlertDialogFooter({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn("flex flex-col-reverse gap-2 px-6 pt-4 pb-6 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

/**
 * The button that confirms and closes the dialog.
 *
 * @param props See {@link IAlertDialogActionProps}.
 * @returns The button.
 */
export function AlertDialogAction({
  variant = "primary",
  className,
  ...props
}: IAlertDialogActionProps): JSX.Element {
  return <AlertDialogPrimitive.Action className={cn(buttonVariants({ variant }), className)} {...props} />;
}

/**
 * The button that closes the dialog without doing anything; it has the focus when the dialog opens.
 *
 * @param props The props of the Radix `AlertDialog.Cancel`, passed on.
 * @returns The button.
 */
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
