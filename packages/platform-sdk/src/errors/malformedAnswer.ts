import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** The error (`internal`, `502`) for a platform success answer the operation does not document. */
export const malformedAnswer: IJsonApiClient["malformedAnswer"] = (...args) =>
  usePlatformClient().malformedAnswer(...args);
