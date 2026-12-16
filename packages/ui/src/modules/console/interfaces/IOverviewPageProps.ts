import type { INavigate } from "./INavigate.ts";

/** Props of {@link OverviewPage}. */
export interface IOverviewPageProps {
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
