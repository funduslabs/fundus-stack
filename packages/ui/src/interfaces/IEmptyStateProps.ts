import type { ComponentProps, ReactNode } from "react";

/** Props of {@link EmptyState}. */
export interface IEmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  /** Icon above the title. */
  readonly icon?: ReactNode;
  /** What is empty, e.g. "No users yet". */
  readonly title: ReactNode;
  /** Text below the title, e.g. what to do next. */
  readonly description?: ReactNode;
  /** Usually one primary button that resolves the empty state. */
  readonly actions?: ReactNode;
}
