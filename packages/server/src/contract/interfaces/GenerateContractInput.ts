/**
 * What {@link generateContract} reads and writes.
 */
export interface GenerateContractInput {
  /** Path of the OpenAPI 3.1 document, e.g. `openapi/v1.yaml`. */
  readonly documentPath: string;
  /** The output directory, e.g. `src/generated`; it is deleted and written again. */
  readonly outputDirectory: string;
  /** First line of every generated file, saying where it comes from and how to regenerate it. */
  readonly header: string;
}
