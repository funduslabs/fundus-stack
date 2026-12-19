import { jsonApiAccept, signalOption } from "@fundusstack/api-client";
import { err, ok } from "@fundusstack/core";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { readResource } from "./readResource.ts";
import type { IDeletionConfirmation } from "../interfaces/IDeletionConfirmation.ts";
import type { IDeletionConfirmationsResource } from "../interfaces/IDeletionConfirmationsResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";

/**
 * The deletions the calling service confirms (`/deletion-confirmations`).
 *
 * @param api - The platform API the requests go through.
 * @returns The deletion confirmations resource.
 */
export function createDeletionConfirmationsResource(api: IPlatformApi): IDeletionConfirmationsResource {
  const operation = "GET /deletion-confirmations/{id}";
  return {
    get: async (eventType, options) => {
      const read = await readResource<IDeletionConfirmation>(
        () =>
          api.GET("/api/platform/v1/deletion-confirmations/{id}", {
            params: { path: { id: eventType } },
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
