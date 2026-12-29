import type { ReactNode } from "react";
/** Props of `FormFailure`. */
export interface IFormFailureProps {
  /** What failed. */
  readonly title: ReactNode;
  /** Why, in the page's language; nothing is shown without it. */
  readonly failure: string | undefined;
}
