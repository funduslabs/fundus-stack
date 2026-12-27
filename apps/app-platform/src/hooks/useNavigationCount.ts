import { useQuery } from "@tanstack/react-query";
import { NAVIGATION_COUNTS } from "../constants/NAVIGATION_COUNTS.ts";
import type { IHostNavigationCount } from "../interfaces/IHostNavigationCount.ts";
import { readListTotal } from "../services/readListTotal.ts";
import { useHost } from "./useHost.ts";
import { useScopedQueryKey } from "./useScopedQueryKey.ts";

/** How long a number stays as read; a change made in the console reads it again at once. */
const STALE_MS = 60_000;

/**
 * The number at an entry of the sidebar, in the format of the page's language.
 *
 * @param count What to count; nothing is read without it.
 * @returns The number, `undefined` while it loads and when it could not be read.
 */
export function useNavigationCount(count: IHostNavigationCount | undefined): string | undefined {
  const { fetch, i18n } = useHost();
  const key = useScopedQueryKey();
  const source = count === undefined ? undefined : NAVIGATION_COUNTS[count];
  const { data } = useQuery({
    queryKey: key(...(source?.key ?? ["noCount"])),
    queryFn: ({ signal }) => (source === undefined ? null : readListTotal(fetch, source.path, signal)),
    enabled: source !== undefined,
    staleTime: STALE_MS,
  });
  if (source === undefined || typeof data !== "number") return undefined;
  return new Intl.NumberFormat(i18n.language).format(data);
}
