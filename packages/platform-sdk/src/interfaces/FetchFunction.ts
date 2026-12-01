/** The `fetch` the SDK sends its requests with. */
export type FetchFunction = (request: Request) => Promise<Response>;
