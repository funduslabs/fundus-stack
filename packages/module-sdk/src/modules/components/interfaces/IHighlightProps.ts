/** Props of {@link Highlight}. */
export interface IHighlightProps {
  /** The text to show. */
  readonly text: string;
  /** What the user searches for, in any case; an empty search marks nothing. */
  readonly search: string;
}
