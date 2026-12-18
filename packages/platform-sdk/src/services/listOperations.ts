import type { JsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** `list` and `page` of a platform list, both on the request of one page. */
export const listOperations: JsonApiClient["listOperations"] = (...args) =>
  usePlatformClient().listOperations(...args);
