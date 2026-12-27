import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";

/** Options of a request that creates something. */
export interface IRedeliverArgs extends IRequestSettings {
  /** `Idempotency-Key`: the same key repeats the first answer instead of creating it again. */
  readonly idempotencyKey?: string;
}
