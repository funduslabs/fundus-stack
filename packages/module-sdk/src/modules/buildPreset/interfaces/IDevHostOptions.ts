import type { ProxyConfig } from "@rsbuild/core";

/** The development host that `pnpm dev` of a module starts. */
export interface IDevHostOptions {
  /** Port of the development host. Default `3000`. */
  readonly port?: number;
  /**
   * Further proxy rules of the development host, such as `/api/` to a
   * platform or a mock server: the requests of `platform.fetch` go to its
   * origin. `/_module/` is the module's development server.
   */
  readonly proxy?: ProxyConfig;
}
