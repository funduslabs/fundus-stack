import type { Command as CommandPrimitive } from "cmdk";
import type { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

/** Props of {@link CommandDialog}. */
export interface ICommandDialogProps extends ComponentProps<typeof DialogPrimitive.Root> {
  /** Accessible name of the palette, e.g. "Command menu". Visually hidden. */
  readonly title: string;
  /** Hint at the bottom, e.g. keyboard instructions. */
  readonly footer?: ReactNode;
  /** Props of the cmdk `Command` inside the dialog, e.g. `shouldFilter`. */
  readonly commandProps?: ComponentProps<typeof CommandPrimitive>;
  /** Props of the dialog panel, e.g. `onCloseAutoFocus`; `className` is merged. */
  readonly contentProps?: Omit<ComponentProps<typeof DialogPrimitive.Content>, "children" | "asChild">;
}
