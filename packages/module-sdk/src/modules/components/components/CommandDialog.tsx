import { Dialog as DialogPrimitive, VisuallyHidden } from "radix-ui";
import type { JSX } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { DIALOG_OVERLAY_CLASSES } from "../constants/DIALOG_OVERLAY_CLASSES.ts";
import type { ICommandDialogProps } from "../interfaces/ICommandDialogProps.ts";
import { cn } from "../services/cn.ts";
import { Command } from "./Command.tsx";

/**
 * A command palette in a dialog, usually opened with ⌘K.
 *
 * @param props See {@link ICommandDialogProps}.
 * @returns The dialog with a `Command` inside.
 */
export function CommandDialog({
  title,
  footer,
  commandProps,
  contentProps,
  children,
  ...props
}: ICommandDialogProps): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  return (
    <DialogPrimitive.Root {...props}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={DIALOG_OVERLAY_CLASSES} />
        <DialogPrimitive.Content
          {...neverRecordMark}
          aria-describedby={undefined}
          {...contentProps}
          className={cn(
            "fixed top-[14vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-[40rem] -translate-x-1/2 overflow-hidden",
            "rounded-xl border border-border bg-surface-raised shadow-dialog outline-none",
            "data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out",
            contentProps?.className,
          )}
        >
          <VisuallyHidden.Root>
            <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
          </VisuallyHidden.Root>
          <Command label={title} {...commandProps}>
            {children}
          </Command>
          {footer && (
            <div className="rule-t flex items-center gap-3 bg-surface-sunken/60 px-4 py-2.5 text-sm text-fg-muted">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
