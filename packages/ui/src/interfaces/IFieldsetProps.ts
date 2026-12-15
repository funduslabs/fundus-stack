import { type ComponentProps, type ReactNode } from "react";

export interface IFieldsetProps extends Omit<ComponentProps<"fieldset">, "children"> {
  legend: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}
