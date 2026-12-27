import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { enforceRateLimit } from "../../../services/enforceRateLimit.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { DEMO_CONTACT_LIMIT } from "../constants/DEMO_CONTACT_LIMIT.ts";
import type { ICreateDemoContactRequestRequest } from "../interfaces/ICreateDemoContactRequestRequest.ts";
import { assertDemoContact } from "./assertDemoContact.ts";
import { countDemoContact } from "./countDemoContact.ts";

/**
 * `POST /organization/demo-contact-requests`: reports a click on "Talk to us"
 * as `platform.demo.contact_requested` and counts it by its feature
 * (`observeDemoContacts`), which is all that is kept of it. The event has the
 * feature and the tenant, the metric only the feature; neither they nor the
 * counter of the limit name the user.
 *
 * @param context - The request context.
 * @param input - The validated request with the feature.
 * @returns `201` with the feature, or why the click is not reported.
 */
export async function createDemoContactRequestHandler(
  context: IRequestContext,
  input: ICreateDemoContactRequestRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { feature } = input.body.data.attributes;
  const possible = assertDemoContact(context, tenant.value, feature);
  if (!possible.isOk) return possible;
  const counted = await enforceRateLimit({
    policy: "demo-contact",
    key: `demo-contact:${tenant.value.id}`,
    ...DEMO_CONTACT_LIMIT,
  });
  if (!counted.isOk) return counted;
  const event = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) =>
      ok(
        await emitEvent(transaction, {
          type: "platform.demo.contact_requested",
          actor: { type: "system" },
          data: { feature },
        }),
      ),
  });
  if (!event.isOk) return event;
  countDemoContact(feature);
  return ok({
    status: 201,
    document: createResourceDocument({
      resource: { type: "demo-contact-requests", id: event.value.id, attributes: { feature } },
    }),
  });
}
