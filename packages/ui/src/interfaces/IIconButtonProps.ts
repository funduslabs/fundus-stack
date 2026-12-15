import type { ComponentProps, ReactNode } from "react";
import type { IButtonProps } from "./IButtonProps.ts";

export interface IIconButtonProps extends Omit<ComponentProps<"button">, "children" | "aria-label"> {
  /** Accessible name. Required, because the button shows only an icon. */
  label: string;
  icon: ReactNode;
  variant?: IButtonProps["variant"];
  size?: IButtonProps["size"];
  isLoading?: boolean;
  asChild?: boolean;
}
