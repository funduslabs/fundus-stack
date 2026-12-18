import type { IPlatformPage } from "@fundusstack/platform-sdk";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IPrincipalCandidate } from "./IPrincipalCandidate.ts";
import type { IPrincipalPickerProps } from "./IPrincipalPickerProps.ts";

/** Props of `PrincipalCandidateList`. */
export interface IPrincipalCandidateListProps<TItem> extends Pick<
  IPrincipalPickerProps,
  "selected" | "onSelectedChange" | "excluded"
> {
  /** The query of one kind of principals. */
  readonly query: UseInfiniteQueryResult<InfiniteData<IPlatformPage<TItem>, string | undefined>>;
  /** The candidate of an item of the query. */
  readonly getCandidate: (item: TItem) => IPrincipalCandidate;
}
