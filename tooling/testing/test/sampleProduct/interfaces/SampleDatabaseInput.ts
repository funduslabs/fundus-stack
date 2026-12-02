/**
 * What `migrateSampleDatabase` needs.
 */
export interface SampleDatabaseInput {
  /** Connection URL of the owner role. */
  readonly ownerUrl: string;
  /** Name of the application role that gets the grants. */
  readonly applicationRole: string;
}
