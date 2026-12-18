/** The `fetch` the SDK sends its requests with. */
export interface IFetchFunction {
  (request: Request): Promise<Response>;
}
