import type { ComponentProps, ReactNode } from "react";

export interface IEmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Usually one primary button that resolves the empty state. */
  actions?: ReactNode;
}
