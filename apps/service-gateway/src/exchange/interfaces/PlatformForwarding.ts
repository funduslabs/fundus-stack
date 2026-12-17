/** How the gateway forwards a request to an operation of the platform. */
export type PlatformForwarding =
  | {
      readonly forward: true;
      /** Headers to set instead of the client's. */
      readonly headers: Readonly<Record<string, string>>;
      /** Headers of the client that are not passed on. */
      readonly withhold: ReadonlySet<string>;
      /** The tenant of the caller, when an exchanged JWT names it. */
      readonly tenantId?: string;
    }
  | {
      readonly forward: false;
      /** The answer to the client. */
      readonly answer: Response;
    };
