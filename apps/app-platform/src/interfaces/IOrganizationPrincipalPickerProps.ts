import type { IPrincipalPickerProps } from "@fundusstack/module-sdk/components";

/** Props of `OrganizationPrincipalPicker`. */
export interface IOrganizationPrincipalPickerProps extends Pick<
  IPrincipalPickerProps,
  "types" | "selected" | "onSelectedChange" | "excluded"
> {}
