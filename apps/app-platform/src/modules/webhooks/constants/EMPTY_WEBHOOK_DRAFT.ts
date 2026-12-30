import type { IWebhookDraft } from "../interfaces/IWebhookDraft.ts";

/** The form that creates a webhook before anything was typed. */
export const EMPTY_WEBHOOK_DRAFT: IWebhookDraft = { url: "", description: "", eventTypes: [] } as const;
