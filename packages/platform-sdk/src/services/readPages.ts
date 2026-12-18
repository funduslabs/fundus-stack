import type { JsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** Every item of a cursor-paginated platform list; a failed page or a repeated cursor is the last result. */
export const readPages: JsonApiClient["readPages"] = (...args) => usePlatformClient().readPages(...args);
