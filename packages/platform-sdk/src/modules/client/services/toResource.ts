import type { IJsonApiClient } from "../../api/interfaces/IJsonApiClient.ts";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/**
 * A platform resource object of the expected `type` as its attributes and `id`, flat, parsed with the schema.
 *
 * @param args - The resource object and the operation, `type` and schema it is expected to have.
 * @returns The attributes with the `id`, or `internal` when the object is not of that type or schema.
 */
export const toResource: IJsonApiClient["toResource"] = (...args) => usePlatformClient().toResource(...args);
