import { createId } from "@fundusstack/core";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import type { EnqueueTaskInput } from "./interfaces/EnqueueTaskInput.ts";
import { insertOutboxMessage } from "./repositories/insertOutboxMessage.ts";

/**
 * Queues a task in the outbox, in the transaction that makes it necessary.
 * The dispatcher runs it with the task consumer of that name and retries it
 * with backoff until it succeeds or is `dead`.
 */
export async function enqueueTask(transaction: TenantTransaction, input: EnqueueTaskInput): Promise<void> {
  await insertOutboxMessage(transaction, {
    id: createId("obx"),
    payload: { kind: "task", task: input.task, input: input.input },
  });
}
