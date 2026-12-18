import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * Sends the read of one page of a platform list: each item of `data` read
 * with `toItem`, and the next cursor.
 */
export const readResourcePage: IJsonApiClient["readResourcePage"] = (...args) =>
  usePlatformClient().readResourcePage(...args);
