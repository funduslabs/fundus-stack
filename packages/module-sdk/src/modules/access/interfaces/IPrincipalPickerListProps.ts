import type { IPrincipalPickerProps } from "./IPrincipalPickerProps.ts";

/** Props of {@link PrincipalPickerList}. */
export interface IPrincipalPickerListProps extends Omit<
  IPrincipalPickerProps,
  "types" | "type" | "onTypeChange" | "search" | "onSearchChange"
> {}
