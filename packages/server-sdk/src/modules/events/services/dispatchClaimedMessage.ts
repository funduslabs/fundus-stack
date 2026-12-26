import { attempt, type IResult } from "@fundusstack/platform-sdk/core";
import { runInSpan } from "../../http/services/runInSpan.ts";
import type { IOutboxDispatcherContext } from "../interfaces/IOutboxDispatcherContext.ts";
import type { IOutboxHandling } from "../interfaces/IOutboxHandling.ts";
import type { IOutboxMessage } from "../interfaces/IOutboxMessage.ts";
import { deliverOutboxMessage } from "./deliverOutboxMessage.ts";
import { dispatchOutboxMessage } from "./dispatchOutboxMessage.ts";
import { exponentialBackoff } from "./exponentialBackoff.ts";
import { markFailedStatement } from "./markFailedStatement.ts";
import { markProcessedStatement } from "./markProcessedStatement.ts";
import { renewClaimStatement } from "./renewClaimStatement.ts";

/**
 * Delivers one claimed message and records the outcome, unless its lease
 * ran out meanwhile (then another replica owns it). Never throws.
 *
 * @param context - The dispatcher's arguments, table and settings.
 * @param message - The claimed message.
 * @param roundTraceparent - The trace of the round that claimed it, for a message without a trace of its own.
 * @returns Whether it was delivered.
 */
export async function dispatchClaimedMessage<TUpdate, TFilter>(
  context: IOutboxDispatcherContext<TUpdate, TFilter>,
  message: IOutboxMessage<TUpdate, TFilter>,
  roundTraceparent?: string,
): Promise<boolean> {
  if (!(await holdsClaim(context, message))) return false;
  let isDelivered = false;
  await dispatchOutboxMessage(
    {
      ...recordingOf(context),
      process: async (claimed) => {
        const processed = await processMessage(context, claimed, roundTraceparent);
        isDelivered = processed.isOk;
        return processed;
      },
      // The kind, target and event type say which consumer failed; all are names in code.
      logger: context.input.logger.child(failureFieldsOf(message)),
    },
    message,
  );
  return isDelivered;
}

/** Whether the claim is still this replica's; extends its lease (`renewClaimStatement`). */
async function holdsClaim<TUpdate, TFilter>(
  context: IOutboxDispatcherContext<TUpdate, TFilter>,
  message: IOutboxMessage<TUpdate, TFilter>,
): Promise<boolean> {
  const { input, table, settings } = context;
  const renewed = await attempt(() => input.execute(renewClaimStatement(table, message, settings.leaseMs)));
  if (renewed.isOk) return renewed.value.length > 0;
  input.logger.warn("outbox claim not renewed", { messageId: message.id, error: renewed.error });
  return false;
}

/**
 * Delivers one message by its kind, in a span of its own: an event's
 * continues the event's `traceparent` and links to it, any other is a
 * child of the round that claimed it.
 */
function processMessage<TUpdate, TFilter>(
  context: IOutboxDispatcherContext<TUpdate, TFilter>,
  message: IOutboxMessage<TUpdate, TFilter>,
  roundTraceparent: string | undefined,
): Promise<IResult<void, unknown>> {
  const { payload } = message;
  const span = {
    name: `outbox.${payload.kind}`,
    kind: "consumer" as const,
    traceparent: payload.kind === "event" ? payload.event.traceparent : roundTraceparent,
    attributes: {
      "fundus.outbox.message_id": message.id,
      ...(payload.kind === "event" ? { "fundus.event.type": payload.event.type } : {}),
    },
  };
  const { input } = context;
  return runInSpan(input.telemetry, span, (trace) => deliverOutboxMessage(input, message, trace));
}

/** How the outcome of a message is recorded: processed, or failed with the backoff of its attempts. */
function recordingOf<TUpdate, TFilter>(
  context: IOutboxDispatcherContext<TUpdate, TFilter>,
): Pick<IOutboxHandling<IOutboxMessage<TUpdate, TFilter>>, "markProcessed" | "markFailed" | "maxAttempts"> {
  const { input, table, settings } = context;
  return {
    markProcessed: async (claimed) => {
      await input.execute(markProcessedStatement(table, claimed));
    },
    markFailed: async ({ message: claimed, error }) => {
      await input.execute(
        markFailedStatement(table, {
          tenantId: claimed.tenantId,
          id: claimed.id,
          attempts: claimed.attempts,
          isDead: claimed.attempts >= settings.maxAttempts,
          delayMs: exponentialBackoff({ baseMs: settings.retryMs, attempts: claimed.attempts }),
          error,
        }),
      );
    },
    maxAttempts: settings.maxAttempts,
  };
}

/** What a log entry of a failed message says about it: its kind and, of an event, the target and the type. */
function failureFieldsOf<TUpdate, TFilter>(
  message: IOutboxMessage<TUpdate, TFilter>,
): Record<string, string> {
  const { payload } = message;
  if (payload.kind !== "event") return { kind: payload.kind };
  return {
    kind: payload.kind,
    eventType: payload.event.type,
    ...(payload.target === undefined ? {} : { eventTarget: payload.target }),
  };
}
