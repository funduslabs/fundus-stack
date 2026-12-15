import type { JsonApiAnswer } from "@fundusstack/api-client";
import { answerOf } from "./platformJsonApi.ts";
import { toPlatformError } from "./platformJsonApi.ts";

/** Sends a write the platform answers without a body (`204`); an error answer is thrown. */
export async function sendWithoutContent(request: () => Promise<JsonApiAnswer>): Promise<void> {
  const { error, response } = await answerOf(request());
  if (!response.ok) throw toPlatformError(response, error);
}
