import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import { DIALOG_SIZES } from "../constants/DIALOG_SIZES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDialogContentProps } from "../interfaces/IDialogContentProps.ts";
import { cn } from "../services/cn.ts";
import { IconButton } from "./IconButton.tsx";

/**
 * Holds the open state of a dialog; renders the Radix `Dialog.Root`.
 *
 * @param props The props of the Radix `Dialog.Root`, passed on.
 * @returns The root of the dialog.
 */
export function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>): JSX.Element {
  return <DialogPrimitive.Root {...props} />;
}

/**
 * Opens the dialog when clicked; renders the Radix `Dialog.Trigger`.
 *
 * @param props The props of the Radix `Dialog.Trigger`, passed on.
 * @returns The trigger.
 */
export function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>): JSX.Element {
  return <DialogPrimitive.Trigger data-opens="modal" {...props} />;
}

/**
 * Closes the dialog when clicked, e.g. as the child of a "Cancel" button; renders the Radix `Dialog.Close`.
 *
 * @param props The props of the Radix `Dialog.Close`, passed on.
 * @returns The close control.
 */
export function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>): JSX.Element {
  return <DialogPrimitive.Close {...props} />;
}

/**
 * A modal window. Always include a `DialogTitle`; add a `DialogDescription`
 * or pass `aria-describedby={undefined}`.
 *
 * @param props See {@link IDialogContentProps}.
 * @returns The window and the backdrop, in a portal.
 */
export function DialogContent({
  size = "md",
  closeLabel,
  isCloseHidden = false,
  className,
  children,
  ...props
}: IDialogContentProps): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  const t = useUiTranslation();
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={DIALOG_OVERLAY_CLASSES} />
      <DialogPrimitive.Content
        {...neverRecordMark}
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

/**
 * The top of a dialog, for its title and description; leaves room for the close button.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The header.
 */
export function DialogHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1 px-6 pt-6 pb-3 pr-14", className)}
      {...props}
    />
  );
}

/**
 * The heading of a dialog; its accessible name.
 *
 * @param props The props of the Radix `Dialog.Title`, passed on.
 * @returns The title.
 */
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

/**
 * Text below the title of a dialog; its accessible description.
 *
 * @param props The props of the Radix `Dialog.Description`, passed on.
 * @returns The description.
 */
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

/**
 * Scrollable main area of a dialog.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The body.
 */
export function DialogBody({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="dialog-body"
      className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-2", className)}
      {...props}
    />
  );
}

/**
 * The bottom strip of a dialog, for its buttons: stacked on small screens, in a row on the right otherwise.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The footer.
 */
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
