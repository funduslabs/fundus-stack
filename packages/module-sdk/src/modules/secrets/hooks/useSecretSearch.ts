import { skipToken, useQuery } from "@tanstack/react-query";
import { SECRET_SEARCH_MIN_LENGTH } from "../constants/SECRET_SEARCH_MIN_LENGTH.ts";
import { SECRET_SEARCH_RESULTS } from "../constants/SECRET_SEARCH_RESULTS.ts";
import type { ISecretPickerEntries } from "../interfaces/ISecretPickerEntries.ts";
import { toSecretEntries } from "../services/toSecretEntries.ts";
import { useDelayedText } from "./useDelayedText.ts";
import { useSecretStore } from "./useSecretStore.ts";

/**
 * The secrets the user may use whose name or path contains a text, in every folder
 * of the internal store: the platform does not search secret sources.
 *
 * @param text What the user searches for; a text too short for the platform finds nothing.
 * @returns The first results and the state of the request.
 */
export function useSecretSearch(text: string): ISecretPickerEntries {
  const { client, keyOf } = useSecretStore();
  const search = useDelayedText(text);
  const query = {
    "filter[search]": search,
    "filter[right]": "use",
    "page[size]": SECRET_SEARCH_RESULTS,
  } as const;
  const results = useQuery({
    queryKey: keyOf("search", search),
    queryFn:
      search.length < SECRET_SEARCH_MIN_LENGTH
        ? skipToken
        : async ({ signal }) => {
            const { data } = await client.GET("/api/platform/v1/secrets", { params: { query }, signal });
            return data?.data ?? [];
          },
    placeholderData: () => undefined,
  });
  const isCurrent = search === text;
  return {
    entries: isCurrent ? toSecretEntries(results.data ?? []) : [],
    isLoading: !isCurrent || results.isLoading,
    isSourceUnavailable: false,
    error: isCurrent ? results.error : null,
  };
}
