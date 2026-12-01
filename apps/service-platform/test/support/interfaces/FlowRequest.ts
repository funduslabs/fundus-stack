import type { TestClient } from "./TestClient.ts";

/**
 * One request of the authorization flow a harness helper sends.
 */
export interface FlowRequest {
  /** HTTP method. */
  readonly method: string;
  /** Path with query. */
  readonly path: string;
  /** Extra headers. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Body. */
  readonly body?: string;
  /** The sending client; the user's browser when absent. */
  readonly client?: TestClient;
}
