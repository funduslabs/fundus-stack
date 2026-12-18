/**
 * @file The server commands of the platform, built to
 * `.output/commands/index.mjs` beside the service and run in its container
 * with its configuration:
 *
 *     node .output/commands/index.mjs <command> [<argument> …]
 *
 * A command changes the database like the service does; the running service
 * carries out what follows from it (events, SpiceDB). Every command that
 * changes something emits an event, which records that it ran. A command
 * prints what it did and never a secret.
 */
import { attempt, err, type IResult } from "@fundusstack/core";
import { type RequestError, telemetryConfigSchema } from "@fundusstack/server";
import { loadPlatformConfig } from "./config/loadPlatformConfig.ts";
import { createApplicationContext } from "./services/createApplicationContext.ts";
import resetOperatorAccess from "./commands/reset-operator-access.ts";
import resetOwnerAccess from "./commands/reset-owner-access.ts";
import sendOwnerInvitation from "./commands/send-owner-invitation.ts";
import type { ServerCommand } from "./interfaces/ServerCommand.ts";
import { endAuthorizationsOfRemovedUser } from "./modules/identity/services/endAuthorizationsOfRemovedUser.ts";
import { endAuthorizationsOfSuspendedTenant } from "./modules/identity/services/endAuthorizationsOfSuspendedTenant.ts";
import { endDelegationsOfDisabledProduct } from "./modules/identity/services/endDelegationsOfDisabledProduct.ts";
import { endDelegationsOfRemovedUser } from "./modules/identity/services/endDelegationsOfRemovedUser.ts";
import { revokeCredentialsOfServiceAccount } from "./modules/identity/services/revokeCredentialsOfServiceAccount.ts";
import { revokeCredentialsOfSuspendedTenant } from "./modules/identity/services/revokeCredentialsOfSuspendedTenant.ts";
import { revokeGrantsOfMovedTenant } from "./modules/identity/services/revokeGrantsOfMovedTenant.ts";
import { revokeServiceAccountTokensOfMovedTenant } from "./modules/identity/services/revokeServiceAccountTokensOfMovedTenant.ts";
import { revokeSessionsOfDeactivatedUser } from "./modules/identity/services/revokeSessionsOfDeactivatedUser.ts";
import { revokeSessionsOfTenant } from "./modules/identity/services/revokeSessionsOfTenant.ts";
import { findNotificationTemplate } from "./modules/registry/services/findNotificationTemplate.ts";
import { unlinkDeletedServiceAccount } from "./modules/registry/services/unlinkDeletedServiceAccount.ts";
import { completeSetupOfCreatedTenant } from "./modules/tenancy/services/completeSetupOfCreatedTenant.ts";
import { suspendServiceAccountsOfDeactivatedOwner } from "./modules/directory/services/suspendServiceAccountsOfDeactivatedOwner.ts";
import { publishRealtimeEvent } from "./modules/events/services/publishRealtimeEvent.ts";
import { scheduleInternalDeliveries } from "./modules/webhooks/services/scheduleInternalDeliveries.ts";
import { scheduleWebhookDeliveries } from "./modules/webhooks/services/scheduleWebhookDeliveries.ts";
import { createNotifications } from "./modules/notifications/services/createNotifications.ts";
import { removeNotificationsOfDeletedUser } from "./modules/notifications/services/removeNotificationsOfDeletedUser.ts";
import { createAuthorityOfCreatedTenant } from "./modules/trust/services/createAuthorityOfCreatedTenant.ts";
import type { OutboxConsumers } from "./interfaces/OutboxConsumers.ts";
import type { HttpOperations } from "./interfaces/HttpOperations.ts";
import { authenticateOAuthAccessToken } from "./modules/identity/services/authenticateOAuthAccessToken.ts";
import { authenticateOperatorJwt } from "./modules/identity/services/authenticateOperatorJwt.ts";
import { authenticateProductJwt } from "./modules/identity/services/authenticateProductJwt.ts";
import { authenticateReceiverJwt } from "./modules/identity/services/authenticateReceiverJwt.ts";
import { authenticateServiceAccountToken } from "./modules/identity/services/authenticateServiceAccountToken.ts";
import { authenticateSession } from "./modules/identity/services/authenticateSession.ts";
import { authenticateWayOutCaller } from "./modules/identity/services/authenticateWayOutCaller.ts";
import { servesOperators } from "./modules/identity/services/servesOperators.ts";
import { lookupModules } from "./modules/registry/services/lookupModules.ts";
import { signTenantClientCertificate } from "./modules/trust/services/signTenantClientCertificate.ts";

/**
 * What the modules do with the outbox's events, the same as in the service
 * (`src/plugins/application.ts`): an entry point combines the modules it
 * needs (07 Code style § 7.8 (5)), and every application context carries
 * them. After the commit
 * of a state change. Event consumers run in this order for every event;
 * reactions that emit events of their own (the end of a tenant's setup,
 * revoked sessions, credentials of service accounts, OAuth authorisations and
 * delegations, suspended service accounts) come before
 * the webhook deliveries (tenant subscriptions, then the webhook
 * subscribers of products) and the realtime fan-out of the event itself.
 * In-app notifications come last: a failure to create them holds back none
 * of these.
 */
const outboxConsumers: OutboxConsumers = {
  events: [
    completeSetupOfCreatedTenant,
    createAuthorityOfCreatedTenant,
    revokeSessionsOfDeactivatedUser,
    revokeSessionsOfTenant,
    revokeCredentialsOfServiceAccount,
    unlinkDeletedServiceAccount,
    revokeCredentialsOfSuspendedTenant,
    revokeServiceAccountTokensOfMovedTenant,
    endAuthorizationsOfRemovedUser,
    endAuthorizationsOfSuspendedTenant,
    endDelegationsOfRemovedUser,
    endDelegationsOfDisabledProduct,
    revokeGrantsOfMovedTenant,
    suspendServiceAccountsOfDeactivatedOwner,
    removeNotificationsOfDeletedUser,
    scheduleWebhookDeliveries,
    scheduleInternalDeliveries,
    publishRealtimeEvent,
    (context, event) => createNotifications(context, { event, findNotificationTemplate }),
  ],
};

/**
 * What the HTTP layer runs of the modules, the same as in the service
 * (`src/plugins/application.ts`); a command serves no request, but every
 * application context carries them.
 */
const httpOperations: HttpOperations = {
  authenticateSession,
  authenticateOAuthAccessToken,
  authenticateServiceAccountToken,
  servesOperators,
  authenticateOperatorJwt,
  authenticateProductJwt,
  authenticateReceiverJwt,
  authenticateWayOutCaller,
  lookupModules,
  signTenantClientCertificate,
};

/** The commands by name. */
const commands = new Map<string, ServerCommand>([
  ["reset-operator-access", resetOperatorAccess],
  ["reset-owner-access", resetOwnerAccess],
  ["send-owner-invitation", sendOwnerInvitation],
]);

const name = process.argv[2] ?? "";
const command = commands.get(name);
if (command === undefined) {
  process.stderr.write(`Unknown command "${name}". Commands: ${[...commands.keys()].join(", ")}\n`);
  process.exitCode = 1;
} else {
  const outcome = await runCommand(command);
  if (outcome.isOk) process.stdout.write(`${outcome.value}\n`);
  else {
    process.stderr.write(`${outcome.error.detail}\n`);
    process.exitCode = 1;
  }
}

/** Runs a command in an application context of its own, which it closes afterwards. */
async function runCommand(command: ServerCommand): Promise<IResult<string, RequestError>> {
  const config = loadPlatformConfig();
  if (!config.isOk) return config;
  // Without telemetry: the Prometheus port belongs to the service running beside the command.
  const created = createApplicationContext({
    outboxConsumers,
    httpOperations,
    config: { ...config.value, telemetry: telemetryConfigSchema.parse({}) },
  });
  if (!created.isOk) return created;
  const context = created.value;
  const ran = await attempt(() => command(context, process.argv.slice(3)));
  await context.realtime.close();
  context.valkey.disconnect();
  await context.database.$client.end({ timeout: 5 });
  await context.telemetry.shutdown();
  if (ran.isOk) return ran.value;
  return err({
    code: "internal",
    detail: ran.error instanceof Error ? ran.error.message : String(ran.error),
  });
}
