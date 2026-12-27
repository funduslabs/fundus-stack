/** Tells the scrolling the page started itself from that of the user. */
export interface IOwnScroll {
  /** The page starts to scroll. */
  readonly start: () => void;
  /** Whether a scroll event still belongs to the last start; asked at each event. */
  readonly takesEvent: () => boolean;
}
