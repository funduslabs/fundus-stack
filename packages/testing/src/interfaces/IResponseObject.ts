/** The parts of a response object read here. */
export interface IResponseObject {
  /** The schema of the body per media type; absent for a response without a body. */
  readonly content?: Readonly<Record<string, { readonly schema?: unknown }>>;
}
