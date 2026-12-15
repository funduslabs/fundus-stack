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

/** The `Root` part of Radix, as `Sheet`. */
export function Sheet(props: ComponentProps<typeof DialogPrimitive.Root>): JSX.Element {
  return <DialogPrimitive.Root {...props} />;
}

/** The `Trigger` part of Radix, as `SheetTrigger`. */
export function SheetTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>): JSX.Element {
  return <DialogPrimitive.Trigger {...props} />;
}

/** The `Close` part of Radix, as `SheetClose`. */
export function SheetClose(props: ComponentProps<typeof DialogPrimitive.Close>): JSX.Element {
  return <DialogPrimitive.Close {...props} />;
}

/** The `DialogTitle` part of the kit, as `SheetTitle`. */
export function SheetTitle(props: ComponentProps<typeof DialogTitle>): JSX.Element {
  return <DialogTitle {...props} />;
}

/** The `DialogDescription` part of the kit, as `SheetDescription`. */
export function SheetDescription(props: ComponentProps<typeof DialogDescription>): JSX.Element {
  return <DialogDescription {...props} />;
}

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
