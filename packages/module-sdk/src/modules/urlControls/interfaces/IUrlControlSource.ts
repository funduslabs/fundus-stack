/** A source of addresses that a `UrlControl` offers besides a custom URL. */
export interface IUrlControlSource {
  /** Identifies the source; what `onSourceChange` receives. Never empty. */
  readonly id: string;
  /** The name of the source, in the language of the page. */
  readonly title: string;
}
