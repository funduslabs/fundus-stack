import { type ComponentProps, type ReactNode } from "react";

/** Props of {@link Fieldset}. */
export interface IFieldsetProps extends Omit<ComponentProps<"fieldset">, "children"> {
  /** The heading of the group of fields. */
  readonly legend: ReactNode;
  /** Help text below the legend. */
  readonly description?: ReactNode;
  /** Validation message for the whole group. */
  readonly error?: ReactNode;
  /** The fields of the group. */
  readonly children: ReactNode;
}
