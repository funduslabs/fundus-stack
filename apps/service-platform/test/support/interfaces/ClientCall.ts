import type { TestClient } from "./TestClient.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";

/**
 * A JSON request a harness helper sends and expects one status for.
 */
export interface ClientCall {
  /** The environment of the run. */
  readonly environment: TestEnvironment;
  /** The sending client. */
  readonly client: TestClient;
  /** HTTP method. */
  readonly method: string;
  /** Target host. */
  readonly host: string;
  /** Path. */
  readonly path: string;
  /** Body, sent as JSON:API unless `contentType` says otherwise. */
  readonly body?: unknown;
  /** Content type of the body. */
  readonly contentType?: string;
  /** Further request headers, e.g. `If-Match`. */
  readonly headers?: Readonly<Record<string, string>>;
  /** The status the helper needs. */
  readonly expectedStatus: number;
}
