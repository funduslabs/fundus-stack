/**
 * Where to fetch a running service's OpenAPI document and where to keep it
 * for the run.
 */
export interface OpenApiDocumentInput {
  /** Port of the running service on 127.0.0.1. */
  readonly port: number;
  /** The service's `coverage/` folder; the document goes to `openapi.json` there. */
  readonly coverageDirectory: string;
}
