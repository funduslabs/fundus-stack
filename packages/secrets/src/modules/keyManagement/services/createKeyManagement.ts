import type { IError, IResult } from "@fundusstack/core";
import { createFileKeyManagement } from "./createFileKeyManagement.ts";
import { createTransitKeyManagement } from "./createTransitKeyManagement.ts";
import type { KeyManagement } from "../interfaces/KeyManagement.ts";
import type { KeyManagementConfig } from "../interfaces/KeyManagementConfig.ts";

/** The key management a configuration names. */
export function createKeyManagement(
  config: KeyManagementConfig,
): IResult<KeyManagement, IError<"invalid_config">> {
  return config.type === "file" ? createFileKeyManagement(config) : createTransitKeyManagement(config);
}
