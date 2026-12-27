import type { ComponentProps, ReactNode } from "react";

/** Props of {@link AppShellBanner}. */
export interface IAppShellBannerProps extends ComponentProps<"output"> {
  /** Usually one small button, e.g. to end the state the banner announces. */
  readonly actions?: ReactNode;
}
