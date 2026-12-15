import type { Command as CommandPrimitive } from "cmdk";
import type { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

export interface ICommandDialogProps extends ComponentProps<typeof DialogPrimitive.Root> {
  /** Accessible name of the palette, e.g. "Command menu". Visually hidden. */
  title: string;
  /** Hint at the bottom, e.g. keyboard instructions. */
  footer?: ReactNode;
  commandProps?: ComponentProps<typeof CommandPrimitive>;
  /** Props of the dialog panel, e.g. `onCloseAutoFocus`; `className` is merged. */
  contentProps?: Omit<ComponentProps<typeof DialogPrimitive.Content>, "children" | "asChild">;
}
