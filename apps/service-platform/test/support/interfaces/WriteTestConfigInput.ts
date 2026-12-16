import type { TestConfigInput } from "./TestConfigInput.ts";

/**
 * Input of `writeTestConfig`.
 */
export interface WriteTestConfigInput extends TestConfigInput {
  /** Folder the file is written to. */
  readonly directory: string;
  /** File name; `fundus.config.yaml` when absent. */
  readonly fileName?: string;
  /** A setting to add to the config, as the path of its keys from the top (a number is an index of a list) and its value. */
  readonly setting?: { readonly path: readonly string[]; readonly value: unknown };
  /** Further settings, added after `setting`. */
  readonly settings?: readonly { readonly path: readonly string[]; readonly value: unknown }[];
}
