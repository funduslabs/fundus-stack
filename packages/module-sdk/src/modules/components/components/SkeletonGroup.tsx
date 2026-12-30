import type { JSX } from "react";
import type { ISkeletonGroupProps } from "../interfaces/ISkeletonGroupProps.ts";

/**
 * Wraps the placeholders of content that loads and says to screen readers what loads. Headings and labels that are
 * known already stand between the placeholders as they are.
 *
 * @param props See {@link ISkeletonGroupProps}.
 * @returns The placeholders with their announcement.
 */
export function SkeletonGroup({ label, children, ...props }: ISkeletonGroupProps): JSX.Element {
  return (
    <div data-slot="skeleton-group" {...props}>
      {children}
      <output className="sr-only">{label}</output>
    </div>
  );
}
