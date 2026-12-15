import type { ComponentProps, ReactNode } from "react";

export interface IAuthLayoutProps extends Omit<ComponentProps<"main">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Product or customer logo above the card. */
  logo?: ReactNode;
  /** Below the card: legal links, "need help?", version. */
  footer?: ReactNode;
}
