import { err, type IResult, ok } from "@fundusstack/core";
import { z } from "zod";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { authenticateService } from "../services/authenticateService.ts";
import { deletionConfirmationResource } from "../services/deletionConfirmationResource.ts";
import { readJsonBody } from "../services/readJsonBody.ts";
import { sendJson } from "../services/sendJson.ts";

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
 */
export async function postDeletionConfirmation(input: FakeRequest): Promise<IResult<void, FakeError>> {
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
  const first = deletion.confirmedAt === null;
  deletion.confirmedAt ??= new Date().toISOString();
  sendJson(input.response, {
    status: first ? 201 : 200,
    body: { data: deletionConfirmationResource(input.state.manifest.slug, eventType, deletion) },
  });
  return ok(undefined);
}
