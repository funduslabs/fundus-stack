import type { ComponentProps, ReactNode } from "react";

/** Props of {@link EmptyState}. */
export interface IEmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  /** `compact` needs little height, e.g. for a section among others: a smaller icon, wider text and no space of its own around it; `default` otherwise. */
  readonly size?: "default" | "compact";
  /** Icon above the title. */
  readonly icon?: ReactNode;
  /** What is empty, e.g. "No users yet". */
  readonly title: ReactNode;
  /** Text below the title, e.g. what to do next. */
  readonly description?: ReactNode;
  /** Usually one primary button that resolves the empty state. */
  readonly actions?: ReactNode;
}
