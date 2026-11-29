import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";
import type { OutboxTask } from "./OutboxTask.ts";

/**
 * Runs one queued task; throwing makes the outbox retry it with backoff.
 */
export type TaskConsumer = (context: ApplicationContext, task: OutboxTask) => Promise<void>;
