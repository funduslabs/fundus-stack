import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { cn } from "../services/cn.ts";
import { DialogDescription, DialogTitle, overlayClasses } from "./Dialog.tsx";
import { IconButton } from "./IconButton.tsx";

export const Sheet: typeof DialogPrimitive.Root = DialogPrimitive.Root;
export const SheetTrigger: typeof DialogPrimitive.Trigger = DialogPrimitive.Trigger;
export const SheetClose: typeof DialogPrimitive.Close = DialogPrimitive.Close;
export const SheetTitle: typeof DialogTitle = DialogTitle;
export const SheetDescription: typeof DialogDescription = DialogDescription;

const sides = {
  right:
    "inset-y-0 right-0 h-full w-[min(100%_-_3rem,var(--sheet-size,26rem))] border-l data-[state=open]:animate-sheet-in-right data-[state=closed]:animate-sheet-out-right",
  left: "inset-y-0 left-0 h-full w-[min(100%_-_3rem,var(--sheet-size,26rem))] border-r data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
  top: "inset-x-0 top-0 max-h-[85dvh] border-b data-[state=open]:animate-sheet-in-top data-[state=closed]:animate-sheet-out-top",
  bottom:
    "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t data-[state=open]:animate-sheet-in-bottom data-[state=closed]:animate-sheet-out-bottom",
} as const;

export interface SheetContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  side?: keyof typeof sides;
  /** Accessible name of the close button; "Close" in the page's language by default. */
  closeLabel?: string;
  hideClose?: boolean;
}

/** A panel sliding in from an edge: detail views, filters, mobile navigation. */
export function SheetContent({
  side = "right",
  closeLabel,
  hideClose = false,
  className,
  children,
  ...props
}: SheetContentProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={overlayClasses} />
      <DialogPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 flex flex-col border-border bg-surface text-fg shadow-dialog outline-none",
          sides[side],
          className,
        )}
        {...props}
      >
        {children}
        {!hideClose && (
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
