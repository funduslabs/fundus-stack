import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * The error (`internal`, `502`) for a platform success answer the operation does not document.
 *
 * @param args - The operation that was answered, as the JSON:API client takes it.
 * @returns The `ApiError` that names the operation.
 */
export const malformedAnswer: IJsonApiClient["malformedAnswer"] = (...args) =>
  usePlatformClient().malformedAnswer(...args);
