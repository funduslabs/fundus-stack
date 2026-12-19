/** What a network frame of MSW that no handler answered tells about itself. */
export interface IUnhandledFrame {
  /** The frame: the protocol it was sent over and its payload. */
  readonly frame: { readonly protocol: string; readonly data: unknown };
  /** MSW's default reactions: log a warning, or fail with an error. */
  readonly defaults: { warn(): void; error(): void };
}
