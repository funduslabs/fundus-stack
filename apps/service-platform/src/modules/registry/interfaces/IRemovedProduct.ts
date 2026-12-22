/** A product that no replica registers any more. */
export interface IRemovedProduct {
  /** Its namespace in SpiceDB. */
  readonly namespace: string;
  /** Its slug; absent when neither the registry nor SpiceDB still names it. */
  readonly slug?: string;
}
