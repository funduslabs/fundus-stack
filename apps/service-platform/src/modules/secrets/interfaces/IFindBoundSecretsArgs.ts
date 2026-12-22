import type { ISecretPlaceName } from "./ISecretPlaceName.ts";

/** Input of `findBoundSecrets`. */
export interface IFindBoundSecretsArgs {
  /** The service account that asks. */
  readonly consumer: string;
  /** The secrets it asks for by reference. */
  readonly places: readonly ISecretPlaceName[];
  /** The secrets it asks for by the names its manifest declares. */
  readonly declaredNames: readonly string[];
}
