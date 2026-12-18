import type { JsonApiClient } from "@fundusstack/api-client";
import { platformClient } from "../constants/platformClient.ts";

/** Every item of a cursor-paginated platform list; a failed page or a repeated cursor is the last result. */
export const readPages: JsonApiClient["readPages"] = platformClient.readPages;
