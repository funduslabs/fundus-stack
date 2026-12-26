import { type IPrincipalReference, PrincipalPicker } from "@fundusstack/module-sdk/components";
import { type JSX, useDeferredValue, useState } from "react";
import { useHost } from "../hooks/useHost.ts";
import { usePrincipalCandidates } from "../hooks/usePrincipalCandidates.ts";
import type { IOrganizationPrincipalPickerProps } from "../interfaces/IOrganizationPrincipalPickerProps.ts";

/**
 * The `PrincipalPicker` over the users, teams and service accounts of the
 * organisation. The choice survives switching the kind and the search.
 *
 * @param props The kinds, the choice and what cannot be chosen.
 * @returns The picker.
 */
export function OrganizationPrincipalPicker({
  types,
  ...choice
}: IOrganizationPrincipalPickerProps): JSX.Element {
  const { i18n } = useHost();
  const [chosenType, setType] = useState<IPrincipalReference["type"]>(types[0] ?? "users");
  const type = types.includes(chosenType) ? chosenType : (types[0] ?? "users");
  const [search, setSearch] = useState("");
  const query = usePrincipalCandidates(type, useDeferredValue(search.trim()));
  function handleRetry(): void {
    void query.refetch();
  }
  function handleLoadMore(): void {
    void query.fetchNextPage();
  }
  return (
    <PrincipalPicker
      types={types}
      type={type}
      onTypeChange={setType}
      search={search}
      onSearchChange={setSearch}
      candidates={query.data?.pages.flatMap((page) => page.items) ?? []}
      isLoading={query.isPending}
      error={query.isError ? query.error.message || i18n.t("errors.failed") : undefined}
      onRetry={handleRetry}
      hasMore={query.hasNextPage}
      isLoadingMore={query.isFetchingNextPage}
      onLoadMore={handleLoadMore}
      {...choice}
    />
  );
}
