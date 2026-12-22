import type { IPrincipalPickerProps } from "@fundusstack/ui";

/** Props of `OrganizationPrincipalPicker`. */
export interface IOrganizationPrincipalPickerProps extends Pick<
  IPrincipalPickerProps,
  "types" | "selected" | "onSelectedChange" | "excluded"
> {}
