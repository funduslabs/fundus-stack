import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { Search } from "lucide-react";
import { Dialog as DialogPrimitive, VisuallyHidden } from "radix-ui";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";
import { overlayClasses } from "./Dialog.tsx";
import { MENU_ITEM_BASE_CLASSES } from "../constants/MENU_ITEM_BASE_CLASSES.ts";
import { MENU_SEPARATOR_CLASSES } from "../constants/MENU_SEPARATOR_CLASSES.ts";
import { MENU_SHORTCUT_CLASSES } from "../constants/MENU_SHORTCUT_CLASSES.ts";

/** A searchable list of actions: the base of command palettes and comboboxes. */
export function Command({ className, ...props }: ComponentProps<typeof CommandPrimitive>): JSX.Element {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn("flex size-full flex-col overflow-hidden bg-surface-raised text-fg", className)}
      {...props}
    />
  );
}

export function CommandInput({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Input>): JSX.Element {
  return (
    <div className="rule-b flex items-center gap-2.5 px-4" data-slot="command-input">
      <Search className="size-4 shrink-0 text-fg-subtle" aria-hidden="true" />
      <CommandPrimitive.Input
        className={cn(
          "h-12 w-full min-w-0 bg-transparent text-md text-fg outline-none placeholder:text-fg-subtle disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function CommandList({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.List>): JSX.Element {
  return (
    <CommandPrimitive.List
      className={cn("max-h-96 scroll-py-2 overflow-y-auto overscroll-contain p-2", className)}
      {...props}
    />
  );
}

export function CommandEmpty({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Empty>): JSX.Element {
  return (
    <CommandPrimitive.Empty
      className={cn("py-8 text-center text-base text-fg-muted", className)}
      {...props}
    />
  );
}

export function CommandGroup({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Group>): JSX.Element {
  return (
    <CommandPrimitive.Group
      className={cn(
        "overflow-hidden [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1",
        "[&_[cmdk-group-heading]]:label-caps",
        className,
      )}
      {...props}
    />
  );
}

export function CommandItem({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Item>): JSX.Element {
  return (
    <CommandPrimitive.Item
      className={cn(
        // cmdk always sets data-disabled and data-selected, to "true" or "false".
        MENU_ITEM_BASE_CLASSES,
        "data-[selected=true]:bg-hover data-[disabled=true]:pointer-events-none data-[disabled=true]:cursor-default data-[disabled=true]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export interface CommandSeparatorProps extends ComponentProps<"div"> {
  /** Keep the separator while the user is searching (hidden by default). */
  alwaysRender?: boolean;
}

/**
 * Visual divider between groups. Purely decorative: cmdk's own separator has
 * `role="separator"`, which is not allowed inside a listbox.
 */
export function CommandSeparator({
  alwaysRender = false,
  className,
  ...props
}: CommandSeparatorProps): JSX.Element | null {
  const searching = useCommandState((state) => state.search !== "");
  if (searching && !alwaysRender) return null;
  return (
    <div
      aria-hidden="true"
      data-slot="command-separator"
      className={cn(MENU_SEPARATOR_CLASSES, className)}
      {...props}
    />
  );
}

export function CommandShortcut({ className, ...props }: ComponentProps<"span">): JSX.Element {
  return <span className={cn(MENU_SHORTCUT_CLASSES, className)} {...props} />;
}

export interface CommandDialogProps extends ComponentProps<typeof DialogPrimitive.Root> {
  /** Accessible name of the palette, e.g. "Command menu". Visually hidden. */
  title: string;
  /** Hint at the bottom, e.g. keyboard instructions. */
  footer?: ReactNode;
  commandProps?: ComponentProps<typeof CommandPrimitive>;
  /** Props of the dialog panel, e.g. `onCloseAutoFocus`; `className` is merged. */
  contentProps?: Omit<ComponentProps<typeof DialogPrimitive.Content>, "children" | "asChild">;
}

/** A command palette in a dialog, usually opened with ⌘K. */
export function CommandDialog({
  title,
  footer,
  commandProps,
  contentProps,
  children,
  ...props
}: CommandDialogProps): JSX.Element {
  return (
    <DialogPrimitive.Root {...props}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={overlayClasses} />
        <DialogPrimitive.Content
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
