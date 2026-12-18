import type { JsonApiClient } from "@fundusstack/api-client";
import { platformClient } from "../constants/platformClient.ts";

/** The error (`internal`, `502`) for a platform success answer the operation does not document. */
export const malformedAnswer: JsonApiClient["malformedAnswer"] = platformClient.malformedAnswer;
