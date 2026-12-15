import type { ComponentProps, ReactNode } from "react";

export interface IEmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  readonly icon?: ReactNode;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** Usually one primary button that resolves the empty state. */
  readonly actions?: ReactNode;
}
