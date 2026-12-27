/**
 * The `fetch` the client of a mail service sends its requests with. Global
 * `fetch` fits, and so does one that leaves through a proxy of the
 * installation.
 */
export interface IMailServiceFetch {
  (input: string, init: RequestInit): Promise<Response>;
}
