/**
 * Where in the request an error was found (JSON:API `source`).
 */
export interface IErrorSource {
  /** JSON Pointer into the request document, e.g. `/data/attributes/email`. */
  readonly pointer?: string;
  /** The query parameter, e.g. `page[size]`. */
  readonly parameter?: string;
  /** The request header, e.g. `If-Match`. */
  readonly header?: string;
}
