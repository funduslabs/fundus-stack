import type { FileKeyManagementConfig } from "./FileKeyManagementConfig.ts";
import type { TransitKeyManagementConfig } from "./TransitKeyManagementConfig.ts";

/** The key management of a service, as configured. */
export type KeyManagementConfig = FileKeyManagementConfig | TransitKeyManagementConfig;
