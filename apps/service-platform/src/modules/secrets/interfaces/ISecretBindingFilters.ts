import type { ISecretPlaceName } from "./ISecretPlaceName.ts";

/** The conditions of a list of bindings. */
export interface ISecretBindingFilters {
  /** The bindings the caller may see; `undefined` when they are checked afterwards or all are visible. */
  readonly visibleIds?: readonly string[] | undefined;
  /** Only bindings of these secrets. */
  readonly secretIds?: readonly string[];
  /** Only bindings of the secrets at these places, of either store. */
  readonly places?: readonly ISecretPlaceName[];
  /** Only bindings of these service accounts. */
  readonly consumers?: readonly string[];
  /** Only bindings for these objects. */
  readonly objects?: readonly string[];
  /** Only bindings of secrets in the folder at this path or below. */
  readonly belowPath?: string;
  /** Only bindings of secrets of this source. */
  readonly sourceId?: string;
}
