/** A secret source as its form holds it. */
export interface ISourceDraft {
  /** The slug, which never changes. */
  readonly slug: string;
  /** The display name. */
  readonly name: string;
  /** The URL below which it serves the contract. */
  readonly url: string;
  /** Whether it asks for the client certificate of the organization. */
  readonly isMtlsEnabled: boolean;
  /** Where people configure it; empty for none. */
  readonly configurationUrl: string;
}
