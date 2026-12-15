import type { ReactNode } from "react";

/** Props of {@link SpecimenSection}. */
export interface ISpecimenSectionProps {
  /** Name of the group of samples. */
  readonly title: string;
  /** The samples, as `SpecimenRow` elements. */
  readonly children: ReactNode;
}
