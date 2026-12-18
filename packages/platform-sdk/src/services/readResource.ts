import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** Sends a read of one platform resource and returns it with `toResource`. */
export const readResource: IJsonApiClient["readResource"] = (...args) =>
  usePlatformClient().readResource(...args);
