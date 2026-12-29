/** A page as the host knows it. */
export interface IUsageRoute {
  /** The slug of the module the page belongs to, `platform` for the host's own. */
  readonly slug: string;
  /** The pattern of its route, with parameters as `{name}`. */
  readonly route: string;
  /** Whether the screen may be recorded while the page is shown. */
  readonly isRecordable: boolean;
}
