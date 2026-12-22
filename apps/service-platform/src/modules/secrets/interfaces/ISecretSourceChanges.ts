import type { ISecretSource } from "./ISecretSource.ts";

/** What an update changes in the row of a source. */
export type ISecretSourceChanges = Partial<
  Pick<ISecretSource, "name" | "url" | "isMtlsEnabled" | "configurationUrl">
>;
