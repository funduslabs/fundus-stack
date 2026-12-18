import type { IError, IResult } from "@fundusstack/core";
import { createFileKeyManagement } from "./createFileKeyManagement.ts";
import { createTransitKeyManagement } from "./createTransitKeyManagement.ts";
import type { IKeyManagement } from "../interfaces/IKeyManagement.ts";
import type { IKeyManagementConfig } from "../interfaces/IKeyManagementConfig.ts";

/** The key management a configuration names. */
export function createKeyManagement(
  config: IKeyManagementConfig,
): IResult<IKeyManagement, IError<"invalid_config">> {
  return config.type === "file" ? createFileKeyManagement(config) : createTransitKeyManagement(config);
}
