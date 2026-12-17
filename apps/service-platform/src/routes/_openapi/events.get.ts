import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

// The OpenAPI components only the operations of the module `events` use
// (see `components.get.ts`), zod twins in `src/modules/events/schemas/`, and
// the root `x-fundus-events` of the document.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module events; always 404",
    $global: {
      // Every event type the platform publishes, those of its operations and those it publishes
      // without a request (policy 08 § 8.5); `exportOpenApi` checks that it holds every type of an operation.
      "x-fundus-events": [
        "platform.application.blocked",
        "platform.application.registered",
        "platform.application.unblocked",
        "platform.authorized_application.created",
        "platform.authorized_application.revoked",
        "platform.authorized_application.updated",
        "platform.customer_module.created",
        "platform.customer_module.deleted",
        "platform.customer_module.updated",
        "platform.customer_service.created",
        "platform.customer_service.deleted",
        "platform.customer_service.updated",
        "platform.delegation.created",
        "platform.delegation.revoked",
        "platform.gateway_route.created",
        "platform.gateway_route.deleted",
        "platform.gateway_route.updated",
        "platform.invitation.resent",
        "platform.invitation.revoked",
        "platform.mfa_factor.activated",
        "platform.mfa_factor.created",
        "platform.mfa_factor.deleted",
        "platform.operator.access_reset",
        "platform.operator_mfa_factor.activated",
        "platform.operator_mfa_factor.created",
        "platform.operator_mfa_factor.deleted",
        "platform.operator_recovery_codes.generated",
        "platform.operator_session.created",
        "platform.operator_session.revoked",
        "platform.operator_sign_in.failed",
        "platform.organization.updated",
        "platform.permission.assigned",
        "platform.permission.unassigned",
        "platform.product.disabled",
        "platform.product.enabled",
        "platform.product.purge_due",
        "platform.recovery_codes.generated",
        "platform.role.assigned",
        "platform.role.created",
        "platform.role.deleted",
        "platform.role.unassigned",
        "platform.role.updated",
        "platform.service_account.created",
        "platform.service_account.deleted",
        "platform.service_account.reactivated",
        "platform.service_account.suspended",
        "platform.service_account.updated",
        "platform.service_account_credential.created",
        "platform.service_account_credential.revoked",
        "platform.session.created",
        "platform.session.reauthenticated",
        "platform.session.reauthentication_failed",
        "platform.session.revoked",
        "platform.sign_in.failed",
        "platform.team.created",
        "platform.team.deleted",
        "platform.team.member_added",
        "platform.team.member_removed",
        "platform.team.updated",
        "platform.tenant.created",
        "platform.tenant.owner_access_reset",
        "platform.tenant.owner_invitation_resent",
        "platform.tenant.purge_due",
        "platform.tenant.ready",
        "platform.tenant.updated",
        "platform.token.revoked",
        "platform.user.created",
        "platform.user.deactivated",
        "platform.user.deleted",
        "platform.user.invited",
        "platform.user.mfa_reset",
        "platform.user.reactivated",
        "platform.user.updated",
        "platform.webhook_subscription.created",
        "platform.webhook_subscription.deleted",
        "platform.webhook_subscription.disabled",
        "platform.webhook_subscription.secret_rotated",
        "platform.webhook_subscription.updated",
      ],
      components: {
        schemas: {
          Audience: {
            oneOf: [
              {
                type: "object",
                required: ["kind", "id"],
                properties: { kind: { const: "user" }, id: { $ref: "#/components/schemas/Id" } },
              },
              {
                type: "object",
                required: ["kind", "id"],
                properties: { kind: { const: "team" }, id: { $ref: "#/components/schemas/Id" } },
              },
              { type: "object", required: ["kind"], properties: { kind: { const: "tenant" } } },
              {
                type: "object",
                required: ["kind", "resource", "permission"],
                properties: {
                  kind: { const: "permission" },
                  resource: { $ref: "#/components/schemas/ObjectRef" },
                  permission: { type: "string" },
                },
              },
            ],
          },
          EventEnvelope: {
            type: "object",
            required: ["id", "type", "tenantId", "actor", "occurredAt", "data"],
            properties: {
              id: { $ref: "#/components/schemas/Id" },
              type: { type: "string", examples: ["platform.user.deactivated"] },
              tenantId: { $ref: "#/components/schemas/Id" },
              actor: {
                // A pseudonym (`psn_…`) is the id of a `user` only, without `act` (ADR 0015).
                anyOf: [
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["type", "id"],
                    properties: {
                      type: { type: "string", enum: ["user", "service_account", "operator"] },
                      id: { type: "string" },
                      act: {
                        type: "object",
                        additionalProperties: false,
                        required: ["sub"],
                        properties: { sub: { type: "string" } },
                      },
                    },
                  },
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["type"],
                    properties: {
                      type: { const: "system" },
                      act: {
                        type: "object",
                        additionalProperties: false,
                        required: ["sub"],
                        properties: { sub: { type: "string" } },
                      },
                    },
                  },
                ],
              },
              occurredAt: { $ref: "#/components/schemas/Timestamp" },
              data: { type: "object", description: "Ids and a short summary; no email addresses or names." },
              audience: { type: "array", items: { $ref: "#/components/schemas/Audience" } },
            },
          },
          EventsAttributes: {
            type: "object",
            properties: {
              type: { type: "string", examples: ["mcp-gateway.virtual_server.created"] },
              tenantId: { $ref: "#/components/schemas/Id", description: "From the token.", readOnly: true },
              actor: { $ref: "#/components/schemas/EventEnvelope/properties/actor" },
              occurredAt: { $ref: "#/components/schemas/Timestamp" },
              data: { type: "object", description: "Ids and a short summary; no email addresses or names." },
              audience: { type: "array", items: { $ref: "#/components/schemas/Audience" } },
              receivedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Events: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "events" },
              id: { $ref: "#/components/schemas/Id", description: "The event id, assigned by the platform." },
              attributes: { $ref: "#/components/schemas/EventsAttributes" },
            },
          },
          EventsDocument: {
            type: "object",
            required: ["data"],
            properties: { data: { $ref: "#/components/schemas/Events" } },
          },
          EventsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                additionalProperties: false,
                required: ["type", "attributes"],
                properties: {
                  type: { const: "events" },
                  attributes: {
                    type: "object",
                    additionalProperties: false,
                    required: ["type", "actor", "occurredAt", "data"],
                    properties: {
                      type: {
                        type: "string",
                        pattern: "^[a-z][a-z0-9-]*\\.[a-z][a-z0-9_]*\\.[a-z][a-z0-9_]*$",
                        examples: ["mcp-gateway.virtual_server.created"],
                      },
                      actor: { $ref: "#/components/schemas/EventEnvelope/properties/actor" },
                      occurredAt: { $ref: "#/components/schemas/Timestamp" },
                      data: { type: "object" },
                      audience: { type: "array", items: { $ref: "#/components/schemas/Audience" } },
                      traceparent: {
                        type: "string",
                        pattern: "^00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}$",
                        description:
                          "W3C `traceparent` of the span that published the event. The platform's handling of the event links to it; without it, to the span of this request. It never reaches a tenant subscription or the realtime channel.",
                        examples: ["00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"],
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);
