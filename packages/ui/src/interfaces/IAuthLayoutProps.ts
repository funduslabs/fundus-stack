import type { ComponentProps, ReactNode } from "react";

export interface IAuthLayoutProps extends Omit<ComponentProps<"main">, "title"> {
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** Product or customer logo above the card. */
  readonly logo?: ReactNode;
  /** Below the card: legal links, "need help?", version. */
  readonly footer?: ReactNode;
}
