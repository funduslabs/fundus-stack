/** Where a source is and how it is called. */
export interface ISourceTarget {
  /** The URL as sent. */
  readonly url: string;
  /** Whether the source asks for the client certificate of the tenant. */
  readonly isMtlsEnabled: boolean;
}
