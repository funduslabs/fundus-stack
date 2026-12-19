import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * A platform resource object of the expected `type` as its attributes and `id`, flat.
 *
 * @param args - The resource object and the operation and `type` it is expected to have.
 * @returns The attributes with the `id`, or `internal` when the object is not of that type.
 */
export const toResource: IJsonApiClient["toResource"] = (...args) => usePlatformClient().toResource(...args);
