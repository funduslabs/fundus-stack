import type { ISupportRequest } from "./ISupportRequest.ts";

/** The help of the page: the contact link of the installation, and the request whose dialog is open. */
export interface ISupportStore {
  /** Where people ask for help when no module provides more, a web page or a `mailto:` address; absent without one. */
  readonly contactUrl?: string | undefined;
  /** The request whose dialog is open, or `undefined`; the same object until it changes. */
  readonly get: () => ISupportRequest | undefined;
  /** Opens the dialog of the host with the request. */
  readonly open: (request: ISupportRequest) => void;
  /** Closes the dialog. */
  readonly close: () => void;
  /** Calls `listener` whenever the dialog opens or closes; returns the function that unsubscribes. */
  readonly subscribe: (listener: () => void) => () => void;
}
