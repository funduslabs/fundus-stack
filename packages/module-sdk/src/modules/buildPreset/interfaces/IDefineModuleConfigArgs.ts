/** The arguments of `defineModuleConfig`. */
export interface IDefineModuleConfigArgs {
  /** The slug of the module, `x-<name>` for a customer module. */
  readonly slug: string;
  /** The file with the module configuration, relative to the project root: `./src/module.ts`. */
  readonly module: string;
  /** Port of the development server. Default `3001`. */
  readonly port?: number;
  /**
   * Origins of the host pages that load the module from its development
   * server as a local module, such as `https://acme.fundus.example`. Only they
   * get CORS headers, and only from the development server.
   */
  readonly hostOrigins?: readonly string[];
}
