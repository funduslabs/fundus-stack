import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";
import type { IPrincipalPickerProps } from "./IPrincipalPickerProps.ts";

/** Props of `PrincipalCandidates`. */
export interface IPrincipalCandidatesProps extends Pick<
  IPrincipalPickerProps,
  "selected" | "onSelectedChange" | "excluded"
> {
  /** The kind of principals listed. */
  readonly type: IPrincipalReference["type"];
  /** The search, once it has two characters. */
  readonly search: { readonly search?: string };
}
