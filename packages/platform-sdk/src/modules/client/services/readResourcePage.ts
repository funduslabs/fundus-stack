import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * Sends the read of one page of a platform list: each item of `data` read
 * with `toItem`, and the next cursor.
 *
 * @param args - The request to send, the operation's name and the reader of one item, as the JSON:API client takes them.
 * @returns The items of the page and the cursor of the next one, or the error of the request or of an item.
 */
export const readResourcePage: IJsonApiClient["readResourcePage"] = (...args) =>
  usePlatformClient().readResourcePage(...args);
