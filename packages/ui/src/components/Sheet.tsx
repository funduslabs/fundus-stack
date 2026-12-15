import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import { SHEET_SIDES } from "../constants/SHEET_SIDES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ISheetContentProps } from "../interfaces/ISheetContentProps.ts";
import { cn } from "../services/cn.ts";
import { DialogDescription, DialogTitle } from "./Dialog.tsx";
import { IconButton } from "./IconButton.tsx";

export const Sheet: typeof DialogPrimitive.Root = DialogPrimitive.Root;
export const SheetTrigger: typeof DialogPrimitive.Trigger = DialogPrimitive.Trigger;
export const SheetClose: typeof DialogPrimitive.Close = DialogPrimitive.Close;
export const SheetTitle: typeof DialogTitle = DialogTitle;
export const SheetDescription: typeof DialogDescription = DialogDescription;

/** A panel sliding in from an edge: detail views, filters, mobile navigation. */
export function SheetContent({
  side = "right",
  closeLabel,
  isCloseHidden = false,
  className,
  children,
  ...props
}: ISheetContentProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={DIALOG_OVERLAY_CLASSES} />
      <DialogPrimitive.Content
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

export function SheetHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("rule-b flex flex-col gap-1 px-6 py-5 pr-14", className)} {...props} />;
}

export function SheetBody({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-5", className)} {...props} />;
}

export function SheetFooter({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn("rule-t flex justify-end gap-2 bg-surface-sunken/60 px-6 py-4", className)}
      {...props}
    />
  );
}
