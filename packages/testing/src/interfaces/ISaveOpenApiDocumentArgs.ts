/**
 * Where to fetch a running service's OpenAPI document and where to keep it
 * for the run.
 */
export interface ISaveOpenApiDocumentArgs {
  /** Port of the running service on 127.0.0.1. */
  readonly port: number;
  /** The service's `coverage/` folder; the document goes to `openapi.json` there. */
  readonly coverageDirectory: string;
  /** The path of the document; `/_openapi.json` when absent. */
  readonly path?: string;
  /** The `Host` to ask, for a service behind a gateway that serves only its addresses; `127.0.0.1:<port>` when absent. */
  readonly host?: string;
}
