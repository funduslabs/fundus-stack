import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";

/**
 * Hands `?search=<text>` to `onSearch` and removes it from the address: the
 * command menu opens an application this way, as applications have no page
 * of their own.
 *
 * @param onSearch Takes the requested search.
 */
export function useRequestedSearch(onSearch: (search: string) => void): void {
  const requested = useSearch({
    strict: false,
    select: (params: Record<string, unknown>) => params["search"],
  });
  const navigate = useNavigate();
  useEffect(() => {
    if (requested === undefined) return;
    onSearch(String(requested));
    void navigate({
      to: ".",
      search: ({ search: _requested, ...rest }: Record<string, unknown>) => rest,
      replace: true,
    });
  }, [requested, onSearch, navigate]);
}
