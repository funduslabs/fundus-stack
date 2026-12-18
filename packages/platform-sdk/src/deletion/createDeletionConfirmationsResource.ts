import { jsonApiAccept, signalOption } from "@fundusstack/api-client";
import { err, ok } from "@fundusstack/core";
import { malformedAnswer } from "../http/malformedAnswer.ts";
import { readResource } from "../http/readResource.ts";
import type { DeletionConfirmation } from "../interfaces/DeletionConfirmation.ts";
import type { DeletionConfirmationsResource } from "../interfaces/DeletionConfirmationsResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";

/** The deletions the calling service confirms (`/deletion-confirmations`). */
export function createDeletionConfirmationsResource(api: PlatformApi): DeletionConfirmationsResource {
  const operation = "GET /deletion-confirmations/{eventType}";
  return {
    get: async (eventType, options) => {
      const read = await readResource<DeletionConfirmation>(
        () =>
          api.GET("/api/platform/v1/deletion-confirmations/{eventType}", {
            params: { path: { eventType } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation, type: "deletion-confirmations" },
      );
      if (!read.isOk) return read;
      // What a service deletes depends on it, so an answer that does not say is no answer.
      const { confirmedAt } = read.value;
      if (confirmedAt !== null && typeof confirmedAt !== "string") return err(malformedAnswer(operation));
      return ok(read.value);
    },
    confirm: async (eventType, options) => {
      const confirmed = await readResource(
        () =>
          api.POST("/api/platform/v1/deletion-confirmations", {
            body: { data: { type: "deletion-confirmations", attributes: { eventType } } },
            headers: { ...jsonApiAccept, "content-type": "application/vnd.api+json" },
            ...signalOption(options?.signal),
          }),
        { operation: "POST /deletion-confirmations", type: "deletion-confirmations" },
      );
      return confirmed.isOk ? ok(undefined) : confirmed;
    },
  };
}
