import type { JsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** A platform resource object of the expected `type` as its attributes and `id`, flat. */
export const toResource: JsonApiClient["toResource"] = (...args) => usePlatformClient().toResource(...args);
