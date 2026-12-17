import { Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ILoadMoreButtonProps } from "../interfaces/ILoadMoreButtonProps.ts";

/**
 * The button below a list that reads its next page; nothing without one.
 *
 * @param props Whether there is a next page, and what reads it.
 * @returns The button, or nothing.
 */
export function LoadMoreButton(props: ILoadMoreButtonProps): JSX.Element | null {
  const { i18n } = useHost();
  if (!props.hasNextPage) return null;
  return (
    <div className="mt-4 flex justify-center">
      <Button isLoading={props.isFetchingNextPage} onClick={props.onLoadMore}>
        {i18n.t("webhooks.loadMore")}
      </Button>
    </div>
  );
}
