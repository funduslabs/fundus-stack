import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import { SHEET_SIDES } from "../constants/SHEET_SIDES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ISheetContentProps } from "../interfaces/ISheetContentProps.ts";
import { cn } from "../services/cn.ts";
import { DialogDescription, DialogTitle } from "./Dialog.tsx";
import { IconButton } from "./IconButton.tsx";

/**
 * Holds the open state of a sheet; renders the Radix `Dialog.Root`.
 *
 * @param props The props of the Radix `Dialog.Root`, passed on.
 * @returns The root of the sheet.
 */
export function Sheet(props: ComponentProps<typeof DialogPrimitive.Root>): JSX.Element {
  return <DialogPrimitive.Root {...props} />;
}

/**
 * Opens the sheet when clicked; renders the Radix `Dialog.Trigger`.
 *
 * @param props The props of the Radix `Dialog.Trigger`, passed on.
 * @returns The trigger.
 */
export function SheetTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>): JSX.Element {
  return <DialogPrimitive.Trigger data-opens="modal" {...props} />;
}

/**
 * Closes the sheet when clicked; renders the Radix `Dialog.Close`.
 *
 * @param props The props of the Radix `Dialog.Close`, passed on.
 * @returns The close control.
 */
export function SheetClose(props: ComponentProps<typeof DialogPrimitive.Close>): JSX.Element {
  return <DialogPrimitive.Close {...props} />;
}

/**
 * The heading of a sheet; its accessible name. Looks like a `DialogTitle`.
 *
 * @param props The props of a `DialogTitle`, passed on.
 * @returns The title.
 */
export function SheetTitle(props: ComponentProps<typeof DialogTitle>): JSX.Element {
  return <DialogTitle {...props} />;
}

/**
 * Text below the title of a sheet; its accessible description. Looks like a `DialogDescription`.
 *
 * @param props The props of a `DialogDescription`, passed on.
 * @returns The description.
 */
export function SheetDescription(props: ComponentProps<typeof DialogDescription>): JSX.Element {
  return <DialogDescription {...props} />;
}

/**
 * A panel sliding in from an edge: detail views, filters, mobile navigation.
 *
 * @param props See {@link ISheetContentProps}.
 * @returns The panel and the backdrop, in a portal.
 */
export function SheetContent({
  side = "right",
  closeLabel,
  isCloseHidden = false,
  container,
  className,
  children,
  ...props
}: ISheetContentProps): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  const t = useUiTranslation();
  return (
    <DialogPrimitive.Portal container={container ?? null}>
      <DialogPrimitive.Overlay className={DIALOG_OVERLAY_CLASSES} />
      <DialogPrimitive.Content
        {...neverRecordMark}
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 flex flex-col border-border bg-surface text-fg shadow-dialog outline-none",
          SHEET_SIDES[side],
          className,
        )}
        {...props}
      >
        {children}
        {!isCloseHidden && (
          <DialogPrimitive.Close asChild>
            <IconButton
              label={closeLabel ?? t("sheet.close")}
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
 * The top of a sheet, for its title and description, with a rule below; leaves room for the close button.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The header.
 */
export function SheetHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("rule-b flex flex-col gap-1 px-6 py-5 pr-14", className)} {...props} />;
}

/**
 * The scrolling main area of a sheet.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The body.
 */
export function SheetBody({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-5", className)} {...props} />;
}

/**
 * The bottom strip of a sheet, for its buttons on the right.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The footer.
 */
export function SheetFooter({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn("rule-t flex justify-end gap-2 bg-surface-sunken/60 px-6 py-4", className)}
      {...props}
    />
  );
}
