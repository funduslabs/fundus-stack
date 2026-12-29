import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ILoadMoreButtonProps } from "../interfaces/ILoadMoreButtonProps.ts";

/**
 * Reads the next page of a list.
 *
 * @param props The list and what reads its next page.
 * @returns The button; nothing after the last page.
 */
export function LoadMoreButton({ query, onLoadMore }: ILoadMoreButtonProps): JSX.Element | null {
  const t = useSecretsText();
  if (!query.hasNextPage) return null;
  return (
    <div>
      <Button type="button" isLoading={query.isFetchingNextPage} onClick={onLoadMore}>
        {t.fixed("loadMore")}
      </Button>
    </div>
  );
}
