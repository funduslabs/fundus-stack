/**
 * One line of the streamed answer of `ReadRelationships`.
 */
export interface IReadRelationshipsLine {
  /** The relationship. */
  readonly result?: {
    /** The relationship as SpiceDB writes it. */
    readonly relationship: {
      /** The resource. */
      readonly resource: { readonly objectType: string; readonly objectId: string };
      /** The relation. */
      readonly relation: string;
      /** The subject, with an empty `optionalRelation` when it has none. */
      readonly subject: {
        readonly object: { readonly objectType: string; readonly objectId: string };
        readonly optionalRelation?: string;
      };
      /** Expiry, or null. */
      readonly optionalExpiresAt?: string | null;
    };
  };
  /** An error in the stream. */
  readonly error?: { readonly message?: string };
}
