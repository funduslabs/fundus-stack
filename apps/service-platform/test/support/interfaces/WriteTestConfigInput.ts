import type { TestConfigInput } from "./TestConfigInput.ts";

/**
 * Input of `writeTestConfig`.
 */
export interface WriteTestConfigInput extends TestConfigInput {
  /** Folder the file is written to. */
  readonly directory: string;
  /** File name; `fundus.config.yaml` when absent. */
  readonly fileName?: string;
}
