import type { JsonApiClient } from "@fundusstack/api-client";
import { platformClient } from "../constants/platformClient.ts";

/** Awaits an `openapi-fetch` request of the platform; a body that is not JSON is `internal` (`502`). */
export const answerOf: JsonApiClient["answerOf"] = platformClient.answerOf;
