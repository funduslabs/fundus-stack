/** The public addresses of single services, as the gateway last heard of them from `service-platform`. */
export interface IServiceHosts {
  /** Whether a host, in lower case, is such an address. It never waits; until the first answer no host is one. */
  readonly has: (host: string) => boolean;
  /** Resolves once the platform named them, asking it if it never did; rejects when it cannot. */
  readonly ensureKnown: () => Promise<void>;
  /** Stops asking. */
  readonly close: () => void;
}
