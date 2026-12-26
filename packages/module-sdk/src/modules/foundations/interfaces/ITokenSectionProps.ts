import type { ReactNode } from "react";

/** Props of {@link TokenSection}. */
export interface ITokenSectionProps {
  /** Name of the group of tokens. */
  readonly title: string;
  /** What the tokens are for. */
  readonly description: string;
  /** The tokens. */
  readonly children: ReactNode;
}
