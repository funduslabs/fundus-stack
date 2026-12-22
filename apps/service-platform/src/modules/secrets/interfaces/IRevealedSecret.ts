import type { ISecret } from "./ISecret.ts";

/** A secret with its value, for the one answer that carries it. */
export interface IRevealedSecret {
  /** The secret. */
  readonly secret: ISecret;
  /** Its value. */
  readonly value: string;
}
