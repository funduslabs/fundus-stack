import type { ReactNode } from "react";

/** Props of {@link FormProblem}. */
export interface IFormProblemProps {
  /** What is missing or wrong now; nothing when all is well. */
  readonly problem: ReactNode;
}
