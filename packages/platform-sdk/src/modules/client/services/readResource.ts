import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * Sends a read of one platform resource and returns it with `toResource`.
 *
 * @param args - The request to send and the operation, resource type and schema it is expected to answer.
 * @returns The resource's attributes and id, or the error of the request or of the answer.
 */
export const readResource: IJsonApiClient["readResource"] = (...args) =>
  usePlatformClient().readResource(...args);
