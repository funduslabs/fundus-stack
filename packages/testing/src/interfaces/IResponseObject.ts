/** The parts of a response object read here. */
export interface IResponseObject {
  readonly content?: Readonly<Record<string, { readonly schema?: unknown }>>;
}
