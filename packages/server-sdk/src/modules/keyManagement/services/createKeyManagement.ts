import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import { createFileKeyManagement } from "./createFileKeyManagement.ts";
import { createTransitKeyManagement } from "./createTransitKeyManagement.ts";
import type { IKeyManagement } from "../interfaces/IKeyManagement.ts";
import type { IKeyManagementConfig } from "../interfaces/IKeyManagementConfig.ts";

/**
 * The key management a configuration names.
 *
 * @param config - The configuration; its `type` picks file or transit key management.
 * @returns The key management, or `invalid_config` when the configuration is unusable.
 */
export function createKeyManagement(
  config: IKeyManagementConfig,
): IResult<IKeyManagement, IError<"invalid_config">> {
  return config.type === "file" ? createFileKeyManagement(config) : createTransitKeyManagement(config);
}
