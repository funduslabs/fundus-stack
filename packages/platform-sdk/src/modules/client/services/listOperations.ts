import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * `list` and `page` of a platform list, both on the request of one page.
 *
 * @param args - The function that requests one page and the reader of one item, as the JSON:API client takes them.
 * @returns The `list` function, which reads every page, and the `page` function, which reads one.
 */
export const listOperations: IJsonApiClient["listOperations"] = (...args) =>
  usePlatformClient().listOperations(...args);
