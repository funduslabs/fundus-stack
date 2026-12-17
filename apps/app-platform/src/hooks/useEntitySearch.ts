import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import type { IEntitySearchState } from "../interfaces/IEntitySearchState.ts";
import { entitySearches } from "../services/entitySearches.ts";
import { useDebounced } from "./useDebounced.ts";
import { useHost } from "./useHost.ts";

/** The fewest characters `filter[search]` accepts. */
const MIN_SEARCH = 2;

/** Milliseconds without typing before the platform is asked. */
const DEBOUNCE_MS = 200;

/**
 * Searches the platform for users, teams, roles, service accounts,
 * applications and webhooks matching `text`, each kind only when the user
 * holds the permission that reads it, once typing pauses. Answers are
 * cached briefly under the resource's query key, so writes that invalidate
 * the resource refresh them. A kind whose search fails finds nothing.
 *
 * @param text What the user typed in the command menu.
 * @returns The hits per kind and whether a search is still running.
 */
export function useEntitySearch(text: string): IEntitySearchState {
  const { session } = useHost();
  const { client, ...scope } = usePlatformClient();
  const typed = text.trim();
  const query = useDebounced(typed, DEBOUNCE_MS);
  const searches = entitySearches().filter((search) => session.permissions.includes(search.permission));
  const isEnabled = query.length >= MIN_SEARCH;
  const answers = useQueries({
    queries: searches.map((search) => ({
      queryKey: platformQueryKey(scope, search.id, "commandMenu", query),
      queryFn: ({ signal }: { signal: AbortSignal }) => search.find(client, query, signal),
      enabled: isEnabled,
      staleTime: 30_000,
      retry: false,
      // The hits of the previous text until the new ones arrive, instead of a flicker.
      placeholderData: keepPreviousData,
    })),
  });
  if (typed.length < MIN_SEARCH) return { results: [], isSearching: false };
  return {
    results: isEnabled ? searches.map((search, index) => ({ search, hits: answers[index]?.data ?? [] })) : [],
    isSearching: typed !== query || answers.some((answer) => answer.isFetching),
  };
}
