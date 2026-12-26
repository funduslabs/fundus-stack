import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authenticateService } from "./authenticateService.ts";
import { deletionConfirmationResource } from "./deletionConfirmationResource.ts";
import { readJsonBody } from "./readJsonBody.ts";
import { sendJson } from "./sendJson.ts";

/** The `DeletionConfirmationsCreateDocument`. */
const createDocumentSchema = z.object({
  data: z.object({
    attributes: z.object({ eventType: z.enum(["platform.tenant.purge_due", "platform.product.purge_due"]) }),
  }),
});

/**
 * `POST /api/platform/v1/deletion-confirmations`: the product has deleted
 * its data. `201` the first time, `200` afterwards, `409` `conflict` when no
 * such deletion runs, as on the platform.
 *
 * @param input - The service's request with its body, the response to write and the fake platform's state.
 * @returns Nothing once the answer is written, or the error to answer (`401`, `400`, `409`).
 */
export async function postDeletionConfirmation(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const authenticated = await authenticateService(input);
  if (!authenticated.isOk) return authenticated;
  const body = await readJsonBody(input.request);
  if (!body.isOk) return body;
  const parsed = createDocumentSchema.safeParse(body.value);
  if (!parsed.success) {
    return err({
      code: "invalid_request",
      detail: "The body is not a DeletionConfirmationsCreateDocument.",
      source: { pointer: "/data/attributes/eventType" },
    });
  }
  const { eventType } = parsed.data.data.attributes;
  const deletion = authenticated.value.deletions.get(eventType);
  if (deletion === undefined) return err({ code: "conflict", detail: "No such deletion runs." });
  const isFirst = deletion.confirmedAt === null;
  const confirmed = isFirst ? { ...deletion, confirmedAt: new Date().toISOString() } : deletion;
  authenticated.value.deletions.set(eventType, confirmed);
  sendJson(input.response, {
    status: isFirst ? 201 : 200,
    body: { data: deletionConfirmationResource(input.state.manifest.slug, eventType, confirmed) },
  });
  return ok(undefined);
}
