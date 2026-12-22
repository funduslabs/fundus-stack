/** What is wrong with the fields of a secret source, in the page's language. */
export interface ISourceFieldErrors {
  /** The problem with the slug. */
  readonly slug?: string;
  /** The problem with the name. */
  readonly name?: string;
  /** The problem with the URL. */
  readonly url?: string;
  /** The problem with the configuration URL. */
  readonly configurationUrl?: string;
}
