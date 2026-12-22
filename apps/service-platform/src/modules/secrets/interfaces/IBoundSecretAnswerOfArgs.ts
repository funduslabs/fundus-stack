import type { IKeyRing } from "@fundusstack/secrets";
import type { IBoundSecret } from "./IBoundSecret.ts";

/** Input of `boundSecretAnswerOf`. */
export interface IBoundSecretAnswerOfArgs {
  /** The secret with its stored value. */
  readonly secret: IBoundSecret;
  /** The tenant it belongs to. */
  readonly tenantId: string;
  /** The key ring of the tenant. */
  readonly keyRing: IKeyRing;
}
