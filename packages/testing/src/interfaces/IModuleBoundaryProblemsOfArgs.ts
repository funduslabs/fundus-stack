/**
 * What `moduleBoundaryProblemsOf` checks.
 */
export interface IModuleBoundaryProblemsOfArgs {
  /** The folder with one folder per module. */
  readonly directory: string;
  /** The tables of the service's schema; a table belongs to the module whose name prefixes it (`identity_session`). */
  readonly tables: readonly string[];
}
