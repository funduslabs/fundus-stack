/** What the page at the address of an ended demo shows, and all the gateway learns about it. */
export interface IEndedDemo {
  /** The language of the page. */
  readonly locale: "en" | "de";
  /** The day until which the data is kept (`2026-01-31`, UTC); absent when it is not known, has passed or the deletion has started. */
  readonly keptUntil?: string;
  /** Where people ask, `platform.demos.contactUrl`. */
  readonly contactUrl?: string;
}
