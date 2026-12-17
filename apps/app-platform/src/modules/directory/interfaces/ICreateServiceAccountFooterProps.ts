import type { IServiceAccountFieldsProps } from "./IServiceAccountFieldsProps.ts";

/** Props of `CreateServiceAccountFooter`. */
export interface ICreateServiceAccountFooterProps extends IServiceAccountFieldsProps {
  /** Closes the dialog. */
  readonly onCancel: () => void;
}
