/** A resource object of a JSON:API document. */
export interface IResourceObject<TAttributes> {
  /** The id of the resource. */
  readonly id: string;
  /** Its attributes. */
  readonly attributes: TAttributes;
}
