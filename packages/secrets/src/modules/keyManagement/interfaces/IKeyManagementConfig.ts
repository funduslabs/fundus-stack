import type { IFileKeyManagementConfig } from "./IFileKeyManagementConfig.ts";
import type { ITransitKeyManagementConfig } from "./ITransitKeyManagementConfig.ts";

/** The key management of a service, as configured. */
export type IKeyManagementConfig = IFileKeyManagementConfig | ITransitKeyManagementConfig;
