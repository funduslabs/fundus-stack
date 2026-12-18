import type { JsonApiClient } from "@fundusstack/api-client";
import { platformClient } from "../constants/platformClient.ts";

/** Sends a platform read and returns `data` of the JSON:API document answered, read with `toItem`. */
export const readPlatformDocument: JsonApiClient["readDocument"] = platformClient.readDocument;
