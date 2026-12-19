/**
 * The folder of a service's test run.
 */
export interface IApiCoverageSettings {
  /**
   * The service's `coverage/` folder: the OpenAPI document of the run in
   * `openapi.json` (`saveOpenApiDocument`), recorded calls in `api/`, the
   * V8 coverage of the service in `v8/`.
   */
  readonly coverageDirectory: string;
}
