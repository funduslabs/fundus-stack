/** One limit a request counts against. */
export interface IRateLimit {
  /** Name of the policy in the `RateLimit` headers. */
  readonly policy: "tenant" | "credential" | "client" | "refused";
  /** What is limited, e.g. `platform:tenant:<id>`. */
  readonly key: string;
  /** Requests allowed per window. */
  readonly limit: number;
}
