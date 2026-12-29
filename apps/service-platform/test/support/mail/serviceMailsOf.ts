import { receiveMail } from "@fundusstack/server-sdk/mail";
import { ok } from "node:assert/strict";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ServiceMail } from "../interfaces/ServiceMail.ts";
import { STAND_IN_MAIL_SERVICE_SECRET } from "./STAND_IN_MAIL_SERVICE_SECRET.ts";
import { standInMailServicePathOf } from "./standInMailServicePathOf.ts";

/**
 * Every post the scenario's stand-in mail service received at `/mails`,
 * oldest first, each read by `receiveMail` as a mail service of the
 * contract reads it: the signature, the document and the expiry. A post the
 * contract refuses fails the step.
 */
export function serviceMailsOf(world: PlatformWorld): ServiceMail[] {
  const path = `${standInMailServicePathOf(world.scenarioId)}/mails`;
  return world.environment.webhookReceiver
    .deliveries()
    .filter((delivery) => delivery.path === path)
    .map((delivery) => {
      const received = receiveMail({
        secret: STAND_IN_MAIL_SERVICE_SECRET,
        headers: delivery.headers,
        body: delivery.body,
        now: new Date(delivery.receivedAt),
      });
      ok(received.isOk, `The mail service got a post outside its contract: ${JSON.stringify(received)}`);
      return {
        mail: received.value,
        receivedAt: delivery.receivedAt,
        ...(delivery.status === undefined ? {} : { status: delivery.status }),
      };
    });
}
