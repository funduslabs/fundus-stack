import type { DOMWindow } from "jsdom";

/** A page of the host `module-platform` a scenario opened in jsdom. */
export interface HostPage {
  /** The page's window. */
  readonly window: DOMWindow;
  /** Script errors and console errors of the page, oldest first. */
  readonly errors: string[];
}
