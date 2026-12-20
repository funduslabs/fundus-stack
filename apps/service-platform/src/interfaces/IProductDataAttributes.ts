/** The attributes that say how far the deletion of a disabled product's data is. */
export interface IProductDataAttributes {
  /** `kept`, or `being_deleted` once an operator started the final deletion. */
  readonly dataStatus: "kept" | "being_deleted";
  /** When the product was disabled, ISO 8601. */
  readonly disabledAt: string;
  /** From when the final deletion can start, ISO 8601. */
  readonly finalDeletionAllowedAt: string;
  /** While `being_deleted`: the services that have not confirmed. */
  readonly unconfirmedServices?: readonly string[];
}
