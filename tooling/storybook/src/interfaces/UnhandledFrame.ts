/** What an unanswered network frame of MSW tells about itself. */
export interface UnhandledFrame {
  readonly frame: { readonly protocol: string; readonly data: unknown };
  readonly defaults: { warn(): void; error(): void };
}
