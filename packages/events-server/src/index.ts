/**
 * @file Public API of `@fundusstack/events-server`: delivering a service's
 * events (ADR G-0011 §8): the outbox a state change writes its events and
 * relationship changes into, its dispatcher and delivery targets (the
 * platform's event intake and authorisation API), the
 * background polling loops, and Standard Webhooks (signing, secrets,
 * posting with protection against server-side request forgery, and
 * verifying on the receiving side).
 */
export { createOutboxDispatcher } from "./services/createOutboxDispatcher.ts";
export { defineOutbox } from "./services/defineOutbox.ts";
export { dispatchOutboxMessage } from "./services/dispatchOutboxMessage.ts";
export { outboxTableSql } from "./services/outboxTableSql.ts";
export type { IClaimedMessage } from "./interfaces/IClaimedMessage.ts";
export type { IEmitEventArgs } from "./interfaces/IEmitEventArgs.ts";
export type { IEventDelivery } from "./interfaces/IEventDelivery.ts";
export type { IEventTarget } from "./interfaces/IEventTarget.ts";
export type { IMessageFailure } from "./interfaces/IMessageFailure.ts";
export type { IOutbox } from "./interfaces/IOutbox.ts";
export type { IOutboxDispatcher } from "./interfaces/IOutboxDispatcher.ts";
export type { ICreateOutboxDispatcherArgs } from "./interfaces/ICreateOutboxDispatcherArgs.ts";
export type { IOutboxEventPayload } from "./interfaces/IOutboxEventPayload.ts";
export type { IOutboxExecute } from "./interfaces/IOutboxExecute.ts";
export type { IOutboxHandling } from "./interfaces/IOutboxHandling.ts";
export type { IDefineOutboxArgs } from "./interfaces/IDefineOutboxArgs.ts";
export type { IOutboxMessage } from "./interfaces/IOutboxMessage.ts";
export type { IOutboxPayload } from "./interfaces/IOutboxPayload.ts";
export type { IOutboxRelationshipDeletePayload } from "./interfaces/IOutboxRelationshipDeletePayload.ts";
export type { IOutboxRelationshipWritePayload } from "./interfaces/IOutboxRelationshipWritePayload.ts";
export type { IOutboxStatement } from "./interfaces/IOutboxStatement.ts";
export type { IOutboxTableSqlArgs } from "./interfaces/IOutboxTableSqlArgs.ts";
export type { IOutboxTargets } from "./interfaces/IOutboxTargets.ts";
export type { IOutboxTransaction } from "./interfaces/IOutboxTransaction.ts";
export type { IQueuedRelationshipsOutcome } from "./interfaces/IQueuedRelationshipsOutcome.ts";
export type { IRelationshipDeleteDelivery } from "./interfaces/IRelationshipDeleteDelivery.ts";
export type { IEnqueueRelationshipDeleteArgs } from "./interfaces/IEnqueueRelationshipDeleteArgs.ts";
export type { IRelationshipTarget } from "./interfaces/IRelationshipTarget.ts";
export type { IRelationshipWriteDelivery } from "./interfaces/IRelationshipWriteDelivery.ts";
export type { IEnqueueRelationshipWriteArgs } from "./interfaces/IEnqueueRelationshipWriteArgs.ts";
export type { IApplyQueuedRelationshipsArgs } from "./interfaces/IApplyQueuedRelationshipsArgs.ts";
export { platformEventTarget } from "./modules/targets/services/platformEventTarget.ts";
export { platformRelationshipTarget } from "./modules/targets/services/platformRelationshipTarget.ts";
export type { IPlatformRelationshipTargetArgs } from "./modules/targets/interfaces/IPlatformRelationshipTargetArgs.ts";
export type { IPlatformTarget } from "./modules/targets/interfaces/IPlatformTarget.ts";
export type { IWrittenZedToken } from "./modules/targets/interfaces/IWrittenZedToken.ts";
export { exponentialBackoff } from "./services/exponentialBackoff.ts";
export { startPollingWorker } from "./services/startPollingWorker.ts";
export type { IExponentialBackoffArgs } from "./interfaces/IExponentialBackoffArgs.ts";
export type { IPollingWorker } from "./interfaces/IPollingWorker.ts";
export type { IStartPollingWorkerArgs } from "./interfaces/IStartPollingWorkerArgs.ts";
export { createWebhookSecret } from "./modules/webhooks/services/createWebhookSecret.ts";
export { isForbiddenAddress } from "./modules/webhooks/services/isForbiddenAddress.ts";
export { postWebhook } from "./modules/webhooks/services/postWebhook.ts";
export { signWebhook } from "./modules/webhooks/services/signWebhook.ts";
export { verifyWebhookSignature } from "./modules/webhooks/services/verifyWebhookSignature.ts";
export type { IIsForbiddenAddressArgs } from "./modules/webhooks/interfaces/IIsForbiddenAddressArgs.ts";
export type { IWebhookRequest } from "./modules/webhooks/interfaces/IWebhookRequest.ts";
export type { ISignWebhookArgs } from "./modules/webhooks/interfaces/ISignWebhookArgs.ts";
export type { IVerifyWebhookSignatureArgs } from "./modules/webhooks/interfaces/IVerifyWebhookSignatureArgs.ts";
