import type { ReactNode } from "react";

/** Props of {@link Material}. */
export interface IMaterialProps {
  /** Name of the material. */
  readonly name: string;
  /** The utility class that applies it. */
  readonly utility: string;
  /** Examples of the material. */
  readonly children: ReactNode;
}
