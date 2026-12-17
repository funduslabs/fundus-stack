import type { ReactElement } from "react";

/** A screen without the console and its document title. */
export interface ICreatedAuthPage {
  /** The document title. */
  readonly title: string;
  /** The screen. */
  readonly element: ReactElement;
}
