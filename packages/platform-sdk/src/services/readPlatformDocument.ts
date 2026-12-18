import type { JsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** Sends a platform read and returns `data` of the JSON:API document answered, read with `toItem`. */
export const readPlatformDocument: JsonApiClient["readDocument"] = (...args) =>
  usePlatformClient().readDocument(...args);
