import type { IIfMatchCondition } from "../../../interfaces/IIfMatchCondition.ts";
import type { ISecretBindingId } from "./ISecretBindingId.ts";

/** Input of `deleteSecretBinding`. */
export interface IDeleteSecretBindingArgs extends ISecretBindingId, IIfMatchCondition {}
