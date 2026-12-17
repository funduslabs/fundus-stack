import type { IPrincipalCandidate } from "./IPrincipalCandidate.ts";
import type { IPrincipalPickerProps } from "./IPrincipalPickerProps.ts";

/** Props of `PrincipalCandidateItem`. */
export interface IPrincipalCandidateItemProps extends Pick<
  IPrincipalPickerProps,
  "selected" | "onSelectedChange" | "excluded"
> {
  /** The candidate. */
  readonly candidate: IPrincipalCandidate;
}
