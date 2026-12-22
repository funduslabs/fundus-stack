import type { ISourceTarget } from "./ISourceTarget.ts";

/** Input of `createSecretSource`. */
export interface ICreateSecretSourceArgs extends ISourceTarget {
  /** The slug, which never changes. */
  readonly slug: string;
  /** The name people see. */
  readonly name: string;
  /** Where people configure the source. */
  readonly configurationUrl: string | null;
}
