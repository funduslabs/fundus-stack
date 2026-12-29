import type { IUncheckedUsageAction } from "./IUncheckedUsageAction.ts";
import type { IUsageReceiver } from "./IUsageReceiver.ts";
import type { IUsageRoute } from "./IUsageRoute.ts";

/** Takes the reports of the page and hands them to the receivers. It keeps only the page people are on. */
export interface IUsageStore {
  /** Adds a receiver and tells it the current page; returns the function that removes it. */
  readonly addReceiver: (receiver: IUsageReceiver) => () => void;
  /** Tells the receivers the next page, before it is rendered. */
  readonly announcePage: (page: IUsageRoute) => void;
  /** Reports that the announced page is shown. */
  readonly showPage: (page: IUsageRoute) => void;
  /** Reports an action of the module with this slug. */
  readonly reportAction: (slug: string, action: IUncheckedUsageAction) => void;
  /** Reports an error of the module with this slug, or of the module of the current page without one. */
  readonly reportError: (slug: string | undefined, error: unknown) => void;
}
