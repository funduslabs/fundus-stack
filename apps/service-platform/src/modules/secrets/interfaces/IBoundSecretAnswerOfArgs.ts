import type { IKeyRing, ISecretSourceResult } from "@fundusstack/server-sdk/secrets";
import type { IBoundSecret } from "./IBoundSecret.ts";

/** Input of `boundSecretAnswerOf`. */
export interface IBoundSecretAnswerOfArgs {
  /** The secret. */
  readonly secret: IBoundSecret;
  /** The tenant it belongs to. */
  readonly tenantId: string;
  /** The key ring of the tenant. */
  readonly keyRing: IKeyRing;
  /** What its source answered; absent for a secret of the internal store. */
  readonly sourced: ISecretSourceResult | undefined;
}
