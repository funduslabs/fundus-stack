/**
 * @file Public API of `@fundusstack/events-server`: delivering a service's
 * events (ADR G-0011 §8): the outbox dispatch step and background polling
 * loops, and Standard Webhooks (signing, secrets, posting with protection
 * against server-side request forgery, and verifying on the receiving
 * side).
 */
export { dispatchOutboxMessage } from "./outbox/dispatchOutboxMessage.ts";
export type { ClaimedMessage } from "./outbox/interfaces/ClaimedMessage.ts";
export type { MessageFailure } from "./outbox/interfaces/MessageFailure.ts";
export type { OutboxHandling } from "./outbox/interfaces/OutboxHandling.ts";
export { exponentialBackoff } from "./workers/exponentialBackoff.ts";
export { startPollingWorker } from "./workers/startPollingWorker.ts";
export type { BackoffInput } from "./workers/interfaces/BackoffInput.ts";
export type { PollingWorker } from "./workers/interfaces/PollingWorker.ts";
export type { PollingWorkerInput } from "./workers/interfaces/PollingWorkerInput.ts";
export { createWebhookSecret } from "./webhooks/createWebhookSecret.ts";
export { isForbiddenAddress } from "./webhooks/isForbiddenAddress.ts";
export { postWebhook } from "./webhooks/postWebhook.ts";
export { signWebhook } from "./webhooks/signWebhook.ts";
export { verifyWebhookSignature } from "./webhooks/verifyWebhookSignature.ts";
export type { AddressCheckInput } from "./webhooks/interfaces/AddressCheckInput.ts";
export type { WebhookRequest } from "./webhooks/interfaces/WebhookRequest.ts";
export type { WebhookSignatureInput } from "./webhooks/interfaces/WebhookSignatureInput.ts";
export type { WebhookVerificationInput } from "./webhooks/interfaces/WebhookVerificationInput.ts";
