/**
 * What `service-gateway` looks up to serve the modules of a tenant and to
 * build the Content Security Policy of the host page.
 */
export interface IModuleLookupAnswer {
  /** The modules of the tenant in the order of the module list. */
  readonly modules: readonly {
    /** Slug. */
    readonly slug: string;
    /** `installation` or `tenant`. */
    readonly source: "installation" | "tenant";
    /** Base URL of the module's server. */
    readonly url: string;
  }[];
  /** The active local modules of the caller, only while they hold `platform.develop_modules`. */
  readonly localModules: readonly {
    /** Slug. */
    readonly slug: string;
    /** Address on `localhost` or `127.0.0.1`, with a port. */
    readonly url: string;
  }[];
}
