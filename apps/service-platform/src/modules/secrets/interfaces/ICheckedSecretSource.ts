import type { ISecretSource } from "./ISecretSource.ts";
import type { ISecretSourceState } from "./ISecretSourceState.ts";

/** A source with what it answered just now. */
export interface ICheckedSecretSource {
  /** The source. */
  readonly source: ISecretSource;
  /** What it answered; absent when it was not asked. */
  readonly state?: ISecretSourceState;
}
