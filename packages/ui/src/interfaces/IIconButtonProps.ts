import type { ComponentProps, ReactNode } from "react";
import type { IButtonProps } from "./IButtonProps.ts";

export interface IIconButtonProps extends Omit<ComponentProps<"button">, "children" | "aria-label"> {
  /** Accessible name. Required, because the button shows only an icon. */
  readonly label: string;
  readonly icon: ReactNode;
  readonly variant?: IButtonProps["variant"];
  readonly size?: IButtonProps["size"];
  readonly isLoading?: boolean;
  readonly asChild?: boolean;
}
