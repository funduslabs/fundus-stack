import type { JSX } from "react";
import type { IDescriptionListSkeletonProps } from "../interfaces/IDescriptionListSkeletonProps.ts";
import { DescriptionList } from "./DescriptionList.tsx";
import { SkeletonValue } from "./SkeletonValue.tsx";

/**
 * A `DescriptionList` while its values load: the terms as they will be, with a placeholder for every value.
 *
 * @param props See {@link IDescriptionListSkeletonProps}.
 * @returns The list.
 */
export function DescriptionListSkeleton({ items }: IDescriptionListSkeletonProps): JSX.Element {
  return (
    <DescriptionList
      items={items.map(({ term, shape = "text" }, index) => ({
        term,
        details: <SkeletonValue shape={shape} index={index} />,
      }))}
    />
  );
}
