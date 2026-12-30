import { Page, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IPageSkeletonProps } from "../interfaces/IPageSkeletonProps.ts";
import { PageContentSkeleton } from "./PageContentSkeleton.tsx";
import { PageHeaderSkeleton } from "./PageHeaderSkeleton.tsx";

/**
 * A page of which nothing is known before it arrives, e.g. one of a module.
 *
 * @param props See {@link IPageSkeletonProps}.
 * @returns The page with placeholders.
 */
export function PageSkeleton({ label }: IPageSkeletonProps): JSX.Element {
  return (
    <Page aria-busy>
      <SkeletonGroup label={label}>
        <PageHeaderSkeleton />
        <PageContentSkeleton />
      </SkeletonGroup>
    </Page>
  );
}
