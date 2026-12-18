import type { JsonApiClient } from "@fundusstack/api-client";
import { platformClient } from "../constants/platformClient.ts";

/** Sends a read of one platform resource and returns it with `toResource`. */
export const readResource: JsonApiClient["readResource"] = platformClient.readResource;
