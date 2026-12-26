/** The answer to a relationship write or delete. */
export interface IRelationshipsWritten {
  /**
   * The `Fundus-ZedToken` of the write. Store it with the resource and
   * read with `{ kind: "atLeastAsFresh", zedToken }` afterwards.
   */
  readonly zedToken: string;
}
