import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";

/** Props of `PrincipalPicker`. */
export interface IPrincipalPickerProps {
  /** The kinds of principals to choose from, in this order. */
  readonly types: readonly IPrincipalReference["type"][];
  /** The principals chosen, by `principalKey`. */
  readonly selected: ReadonlyMap<string, IPrincipalReference>;
  /** Takes the principals chosen after every change. */
  readonly onSelectedChange: (selected: Map<string, IPrincipalReference>) => void;
  /** Principals that cannot be chosen (members or assignees already), by `principalKey`. */
  readonly excluded?: ReadonlySet<string> | undefined;
}
