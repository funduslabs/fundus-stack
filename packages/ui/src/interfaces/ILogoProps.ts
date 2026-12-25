import type { ComponentProps } from "react";
import type { Avatar as AvatarPrimitive } from "radix-ui";

/** Props of {@link Logo}. */
export interface ILogoProps extends Omit<ComponentProps<typeof AvatarPrimitive.Root>, "children"> {
  /** The organization or product; the alternative text of the logo and what its initials are made of. */
  readonly name: string;
  /** URL of the logo; the initials show without one and when it cannot be loaded. */
  readonly src?: string | undefined;
  /** The background the logo can be seen on, whatever the theme: `dark` for a white logo; `light` by default. */
  readonly background?: "light" | "dark" | undefined;
  /** Hides the logo from assistive technology, next to the name as text. */
  readonly isDecorative?: boolean;
  /** The height, as of an `Avatar`; `md` by default. A wide logo gets up to about five times as wide. */
  readonly size?: "md" | "lg" | "xl";
}
