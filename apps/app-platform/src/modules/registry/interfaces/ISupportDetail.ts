/** One technical detail for the support, as text. */
export interface ISupportDetail {
  /** Tells the details apart. */
  readonly key: string;
  /** What it is, in the language of the console. */
  readonly term: string;
  /** Its value. */
  readonly details: string;
}
