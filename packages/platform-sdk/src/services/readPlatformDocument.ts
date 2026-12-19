import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * Sends a platform read and returns `data` of the JSON:API document answered, read with `toItem`.
 *
 * @param args - The request to send, the operation's name and the reader of `data`, as the JSON:API client takes them.
 * @returns The item that `toItem` read, or the error of the request or of the reading.
 */
export const readPlatformDocument: IJsonApiClient["readDocument"] = (...args) =>
  usePlatformClient().readDocument(...args);
