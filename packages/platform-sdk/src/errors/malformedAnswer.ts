import type { JsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** The error (`internal`, `502`) for a platform success answer the operation does not document. */
export const malformedAnswer: JsonApiClient["malformedAnswer"] = (...args) =>
  usePlatformClient().malformedAnswer(...args);
