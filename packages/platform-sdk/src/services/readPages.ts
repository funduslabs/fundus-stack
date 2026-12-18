import type { IJsonApiClient } from "@fundusstack/api-client";
import { usePlatformClient } from "../clients/usePlatformClient.ts";

/** Every item of a cursor-paginated platform list; a failed page or a repeated cursor is the last result. */
export const readPages: IJsonApiClient["readPages"] = (...args) => usePlatformClient().readPages(...args);
