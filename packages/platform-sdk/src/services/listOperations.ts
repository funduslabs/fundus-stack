import type { JsonApiClient } from "@fundusstack/api-client";
import { platformClient } from "../constants/platformClient.ts";

/** `list` and `page` of a platform list, both on the request of one page. */
export const listOperations: JsonApiClient["listOperations"] = platformClient.listOperations;
