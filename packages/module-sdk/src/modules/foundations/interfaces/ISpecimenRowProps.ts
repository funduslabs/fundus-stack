import type { ReactNode } from "react";

/** Props of {@link SpecimenRow}. */
export interface ISpecimenRowProps {
  /** What the row shows, such as a class and a weight. */
  readonly label: string;
  /** The sample text. */
  readonly children: ReactNode;
}
