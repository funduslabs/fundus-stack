import type { IPrincipalCandidate } from "./IPrincipalCandidate.ts";
import type { IPrincipalPickerProps } from "./IPrincipalPickerProps.ts";

/** Props of {@link PrincipalPickerItem}. */
export interface IPrincipalPickerItemProps extends Pick<
  IPrincipalPickerProps,
  "selected" | "onSelectedChange" | "excluded"
> {
  /** The candidate. */
  readonly candidate: IPrincipalCandidate;
}
