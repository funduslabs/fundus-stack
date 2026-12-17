import type { IServiceAccountFieldErrors } from "./IServiceAccountFieldErrors.ts";
import type { IServiceAccountFieldsProps } from "./IServiceAccountFieldsProps.ts";

/** Props of `ServiceAccountOwnerFields`. */
export interface IServiceAccountOwnerFieldsProps extends IServiceAccountFieldsProps {
  /** What the form says at its fields. */
  readonly errors: IServiceAccountFieldErrors;
}
