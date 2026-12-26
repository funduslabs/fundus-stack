import type { JSX } from "react";
import type { ISpecimenSectionProps } from "../interfaces/ISpecimenSectionProps.ts";

/**
 * A group of samples of the type specimen in Storybook.
 *
 * @param props See {@link ISpecimenSectionProps}.
 * @returns The title above a card with the samples.
 */
export function SpecimenSection({ title, children }: ISpecimenSectionProps): JSX.Element {
  return (
    <section className="mb-10">
      <h2 className="label-caps mb-2">{title}</h2>
      <div className="rounded-xl border border-border bg-surface px-6">{children}</div>
    </section>
  );
}
