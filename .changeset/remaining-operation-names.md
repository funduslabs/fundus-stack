---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

The last operations follow policy 08 § 8.5 (1) and § 8.6 (1) and (4) (FUN-250). Breaking:

- `/webhook/subscriptions` → `/webhook-subscriptions`, `/webhook/deliveries` → `/webhook-deliveries`; `rotateWebhookSecret` → `rotateSecretWebhookSubscription`, `redeliverWebhook` → `redeliverWebhookDelivery`.
- `publishEvent` → `createEvent` (`POST /events`), `evaluate` → `createEvaluation` (`POST /authz/evaluations`).
- `resendTenantOwnerInvitation` → `resendOwnerInvitationTenant`, `resetTenantOwnerAccess` → `resetOwnerAccessTenant`.
- `GET /deletion-confirmations/{eventType}` → `/deletion-confirmations/{id}`; the id is the event type.
- `POST /auth/invitations/accept` → `POST /auth/invitation-acceptances` (`createInvitationAcceptance`, was `acceptInvitation`).
- The OpenAPI export lists no operation as not renamed any more.
- `platform-sdk`: the webhook and deletion-confirmation resources call the new paths; the generated types follow.
