/** What a static server answers to one request. */
export interface IStaticAnswer {
  /** The status. */
  readonly status: number;
  /** The headers. */
  readonly headers: Readonly<Record<string, string>>;
  /** The file to send, absent for an answer without a body. */
  readonly file?: string;
}
