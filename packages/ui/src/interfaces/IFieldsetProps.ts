import { type ComponentProps, type ReactNode } from "react";

export interface IFieldsetProps extends Omit<ComponentProps<"fieldset">, "children"> {
  readonly legend: ReactNode;
  readonly description?: ReactNode;
  readonly error?: ReactNode;
  readonly children: ReactNode;
}
