import type { JsonApiClient } from "@fundusstack/api-client";
import { platformClient } from "../constants/platformClient.ts";

/** A platform resource object of the expected `type` as its attributes and `id`, flat. */
export const toResource: JsonApiClient["toResource"] = platformClient.toResource;
