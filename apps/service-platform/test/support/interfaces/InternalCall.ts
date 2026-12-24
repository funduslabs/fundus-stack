/**
 * A request of a service to the internal address of the platform.
 */
export interface InternalCall {
  /** The HTTP method. */
  readonly method: string;
  /** The path with its query; `{name}` is a remembered value. */
  readonly path: string;
  /** Headers; `{name}` is a remembered value. */
  readonly headers?: Readonly<Record<string, string>>;
  /** The body, JSON:API unless a header says otherwise; `{name}` is a remembered value. */
  readonly body?: string;
  /** Holds back the last byte of the body until it settles. */
  readonly holdBack?: Promise<void>;
}
