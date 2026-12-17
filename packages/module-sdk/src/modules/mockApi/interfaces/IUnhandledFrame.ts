/** What a network frame of MSW that no handler answered tells about itself. */
export interface IUnhandledFrame {
  readonly frame: { readonly protocol: string; readonly data: unknown };
  readonly defaults: { warn(): void; error(): void };
}
