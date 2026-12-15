import type { ComponentProps, ReactNode } from "react";
import type { IButtonProps } from "./IButtonProps.ts";

/** Props of {@link IconButton}. */
export interface IIconButtonProps extends Omit<ComponentProps<"button">, "children" | "aria-label"> {
  /** Accessible name. Required, because the button shows only an icon. */
  readonly label: string;
  /** The icon the button shows. */
  readonly icon: ReactNode;
  /** The look of the button, as for `Button`. */
  readonly variant?: IButtonProps["variant"];
  /** The size of the button, as for `Button`. */
  readonly size?: IButtonProps["size"];
  /** Shows a spinner instead of the icon and disables the button. */
  readonly isLoading?: boolean;
  /** Render the child element (e.g. a router link) with button styles instead of a `<button>`. */
  readonly asChild?: boolean;
}
