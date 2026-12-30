import type { ComponentProps } from "react";

/** Props of {@link SkeletonGroup}. */
export interface ISkeletonGroupProps extends ComponentProps<"div"> {
  /** What loads, announced to screen readers, which do not see the placeholders. */
  readonly label: string;
}
