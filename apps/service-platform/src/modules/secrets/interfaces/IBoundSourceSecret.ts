import type { IBoundSecret } from "./IBoundSecret.ts";
import type { ISecretSource } from "./ISecretSource.ts";

/** A bound secret of a source. */
export interface IBoundSourceSecret extends IBoundSecret {
  /** The source. */
  readonly source: ISecretSource;
}
