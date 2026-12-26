import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IDeliverOnceArgs } from "../interfaces/IDeliverOnceArgs.ts";
import type { ISentMails } from "../interfaces/ISentMails.ts";

/**
 * Creates the memory of sent mails of one replica (`ISentMails`): the IDs of
 * delivered mails with their expiry, in the order they were sent, and the
 * deliveries in flight. When a mail is remembered, the oldest IDs are
 * forgotten as long as they have expired or more than `limit` are kept.
 *
 * @param limit - The most IDs to remember.
 * @returns The memory of sent mails.
 */
export function createSentMails(limit: number): ISentMails {
  const sent = new Map<string, number>();
  const inFlight = new Map<string, Promise<IResult<undefined, IRequestError>>>();
  const remember = (id: string, expiresAt: Date): void => {
    const now = Date.now();
    for (const [known, until] of sent) {
      if (until > now && sent.size < limit) break;
      sent.delete(known);
    }
    sent.set(id, expiresAt.getTime());
  };
  const deliverOnce = async (
    input: IDeliverOnceArgs,
  ): Promise<IResult<"sent" | "duplicate", IRequestError>> => {
    if ((sent.get(input.id) ?? 0) > Date.now()) return ok("duplicate");
    const running = inFlight.get(input.id);
    if (running !== undefined) {
      const shared = await running;
      return shared.isOk ? ok("duplicate") : shared;
    }
    const delivery = input.deliver();
    inFlight.set(input.id, delivery);
    const delivered = await delivery;
    inFlight.delete(input.id);
    if (!delivered.isOk) return delivered;
    remember(input.id, input.expiresAt);
    return ok("sent");
  };
  return { deliverOnce, size: () => sent.size };
}
