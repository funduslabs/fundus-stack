import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { ILoadMoreButtonProps } from "../interfaces/ILoadMoreButtonProps.ts";

/**
 * The button below a list that reads its next page; nothing without one.
 *
 * @param props Whether there is a next page, and what reads it.
 * @returns The button, or nothing.
 */
export function LoadMoreButton(props: ILoadMoreButtonProps): JSX.Element | null {
  const t = useWebhooksText();
  if (!props.hasNextPage) return null;
  return (
    <div className="mt-4 flex justify-center">
      <Button isLoading={props.isFetchingNextPage} onClick={props.onLoadMore}>
        {t.fixed("loadMore")}
      </Button>
    </div>
  );
}
