import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** A platform resource object of the expected `type` as its attributes and `id`, flat. */
export const toResource: IJsonApiClient["toResource"] = (...args) => usePlatformClient().toResource(...args);
