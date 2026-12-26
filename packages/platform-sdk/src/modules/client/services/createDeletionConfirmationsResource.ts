import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { ok } from "../../core/services/ok.ts";
import { readResource } from "./readResource.ts";
import type { IDeletionConfirmationsResource } from "../interfaces/IDeletionConfirmationsResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import { deletionConfirmationSchema } from "../schemas/deletionConfirmationSchema.ts";

/**
 * The deletions the calling service confirms (`/deletion-confirmations`).
 *
 * @param api - The platform API the requests go through.
 * @returns The deletion confirmations resource.
 */
export function createDeletionConfirmationsResource(api: IPlatformApi): IDeletionConfirmationsResource {
  const operation = "GET /deletion-confirmations/{id}";
  return {
    // What a service deletes depends on `confirmedAt`, so the schema refuses an answer without it.
    get: (eventType, options) =>
      readResource(
        () =>
          api.GET("/api/platform/v1/deletion-confirmations/{id}", {
            params: { path: { id: eventType } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation, type: "deletion-confirmations", schema: deletionConfirmationSchema },
      ),
    confirm: async (eventType, options) => {
      const confirmed = await readResource(
        () =>
          api.POST("/api/platform/v1/deletion-confirmations", {
            body: { data: { type: "deletion-confirmations", attributes: { eventType } } },
            headers: { ...jsonApiAccept, "content-type": "application/vnd.api+json" },
            ...signalOption(options?.signal),
          }),
        {
          operation: "POST /deletion-confirmations",
          type: "deletion-confirmations",
          schema: deletionConfirmationSchema,
        },
      );
      return confirmed.isOk ? ok(undefined) : confirmed;
    },
  };
}
