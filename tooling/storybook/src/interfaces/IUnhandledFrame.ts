/** What an unanswered network frame of MSW tells about itself. */
export interface IUnhandledFrame {
  /** The frame itself: its protocol (`http`, `ws`, …) and its protocol-specific data. */
  readonly frame: { readonly protocol: string; readonly data: unknown };
  /** MSW's default reactions to an unanswered frame: log a warning or fail it. */
  readonly defaults: { warn(): void; error(): void };
}
