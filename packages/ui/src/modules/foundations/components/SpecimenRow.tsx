import type { JSX } from "react";
import type { ISpecimenRowProps } from "../interfaces/ISpecimenRowProps.ts";

/**
 * One sample of the type specimen in Storybook.
 *
 * @param props See {@link ISpecimenRowProps}.
 * @returns The label next to the sample.
 */
export function SpecimenRow({ label, children }: ISpecimenRowProps): JSX.Element {
  return (
    <div className="grid grid-cols-[9rem_minmax(0,1fr)] items-baseline gap-6 border-b border-border-subtle py-4 last:border-b-0">
      <span className="text-sm text-fg-muted">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
