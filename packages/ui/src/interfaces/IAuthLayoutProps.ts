import type { ComponentProps, ReactNode } from "react";

/** Props of {@link AuthLayout}. */
export interface IAuthLayoutProps extends Omit<ComponentProps<"main">, "title"> {
  /** The heading of the card. */
  readonly title: ReactNode;
  /** Text below the heading. */
  readonly description?: ReactNode;
  /** Product or customer logo above the card. */
  readonly logo?: ReactNode;
  /** Below the card: legal links, "need help?", version. */
  readonly footer?: ReactNode;
}
