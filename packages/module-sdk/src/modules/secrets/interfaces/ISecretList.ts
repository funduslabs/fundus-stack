import type { ISecretResource } from "./ISecretResource.ts";

/** Secrets read from the platform, or that their secret source did not answer. */
export interface ISecretList {
  /** The secrets; none while the source is unavailable. */
  readonly secrets: readonly ISecretResource[];
  /** The secret source behind them does not answer. */
  readonly isSourceUnavailable: boolean;
}
