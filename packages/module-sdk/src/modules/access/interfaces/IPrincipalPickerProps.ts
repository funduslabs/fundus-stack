import type { IPrincipalCandidate } from "./IPrincipalCandidate.ts";
import type { IPrincipalReference } from "./IPrincipalReference.ts";

/** Props of {@link PrincipalPicker}. */
export interface IPrincipalPickerProps {
  /** The kinds of principals to choose from, in this order. */
  readonly types: readonly IPrincipalReference["type"][];
  /** The kind whose candidates are listed. */
  readonly type: IPrincipalReference["type"];
  /** Called with the kind the user switches to. */
  readonly onTypeChange: (type: IPrincipalReference["type"]) => void;
  /** The text in the search field. */
  readonly search: string;
  /** Called with the new text of the search field. */
  readonly onSearchChange: (search: string) => void;
  /** The principals of the kind that match the search, as the product read them. */
  readonly candidates: readonly IPrincipalCandidate[];
  /** The candidates are on their way; shows a spinner instead of them. */
  readonly isLoading?: boolean;
  /** Why the product could not read the candidates; shown instead of them. */
  readonly error?: string | undefined;
  /** Offers "Try again" next to `error`. */
  readonly onRetry?: () => void;
  /** Whether there are more candidates to read. */
  readonly hasMore?: boolean;
  /** More candidates are on their way. */
  readonly isLoadingMore?: boolean;
  /** Reads more candidates. */
  readonly onLoadMore?: () => void;
  /** The principals chosen, by `principalKey`. */
  readonly selected: ReadonlyMap<string, IPrincipalReference>;
  /** Called with the principals chosen after every change. */
  readonly onSelectedChange: (selected: Map<string, IPrincipalReference>) => void;
  /** Principals that cannot be chosen (members or assignees already), by `principalKey`. */
  readonly excluded?: ReadonlySet<string> | undefined;
}
