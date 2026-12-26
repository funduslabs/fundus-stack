import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * Every item of a cursor-paginated platform list; a failed page or a repeated cursor is the last result.
 *
 * @param args - The function that reads one page for a cursor, as the JSON:API client takes it.
 * @returns The items of all pages in order, or the error of the page that failed.
 */
export const readPages: IJsonApiClient["readPages"] = (...args) => usePlatformClient().readPages(...args);
