import type { ComponentProps } from "react";

/** Props of {@link Form}. */
export interface IFormProps extends Omit<ComponentProps<"form">, "noValidate"> {}
