/**
 * The internal modules of a service (ADR G-0011: a modular monolith whose
 * modules own their tables, prefixed with the module name).
 */
export interface IContractModules {
  /** The folder with one folder per module, e.g. `src/modules`. */
  readonly directory: string;
}
