Feature: Deliver an event of a service
  Services hand the events of their outbox to the platform with the token of
  their service account: a service of the installation with its JWT, a
  customer service with the access token of the service account its
  registration names; only they hold `platform.publish_events`. The tenant and the producing service come from the
  token, the type must start with that service's slug, the platform assigns
  the id, and the id of the outbox entry, sent as `Idempotency-Key` per
  tenant and producing service, makes retries idempotent. Accepted events are
  forwarded to the organization's webhooks, those of a product while it is
  enabled for it.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"

  @smoke @operation:createEvent:201
  Scenario: A service and a customer service deliver an event, and a subscription receives both
    Given the organization "acme" has the service account "invoices"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    And "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response value "/data/id" matches "^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$"
    And the response value "/data/attributes/tenantId" is "{acme.id}"
    And the response value "/data/attributes/receivedAt" matches "^20"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "notesEvent"
    And the webhook receiver receives a delivery of "notes.notebook.created" whose "/id" is "{notesEvent}"
    And the delivery object "" has only the members "actor,audience,data,id,occurredAt,tenantId,type"
    And the delivery value "/tenantId" is "{acme.id}"
    And the delivery value "/data/notebookId" is "01900000-001e-7310-8000-000000000000"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "x-invoices.invoice.paid", "actor": { "type": "service_account", "id": "{invoices.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "invoiceId": "42" } } } }
      """
    When "invoices" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/tenantId" is "{acme.id}"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "invoicesEvent"
    And the webhook receiver receives a delivery of "x-invoices.invoice.paid" whose "/id" is "{invoicesEvent}"
    And the delivery value "/actor/id" is "{invoices.id}"

  @operation:createEvent:201
  Scenario: A customer service delivers to the platform with its access token
    Given the organization "acme" has the service account "invoices"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "x-invoices.invoice.paid", "actor": { "type": "service_account", "id": "{invoices.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "invoices" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema

  Scenario: The services of the installation and the account of a customer service may publish
    Given the organization "acme" has the service account "invoices"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    Then the organization "acme" lists the relationship "tenant:{acme.id}#service@service_account:notes"
    And the organization "acme" lists the relationship "tenant:{acme.id}#service@service_account:wiki"
    And the organization "acme" lists the relationship "tenant:{acme.id}#event_publisher@service_account:{invoices.id}"

  @operation:createEvent:201
  Scenario: A pseudonymised event keeps its pseudonym on the way to the webhooks
    Given "alice" subscribed the webhook receiver of tenant "acme" to "notes.*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And I remember the response value "/data/id" as "event"
    And the webhook receiver receives a delivery of "notes.notebook.created" whose "/id" is "{event}"
    And the delivery value "/actor/id" is "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p"

  @operation:createEvent:400
  Scenario Outline: A pseudonymous actor must be a user with a pseudonym as id and no act
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": <actor>, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

    Examples:
      | actor                                                                                                                |
      | { "type": "service_account", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p" }                                                |
      | { "type": "user", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2" }                                                            |
      | { "type": "user", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p", "act": { "sub": "01900000-0011-7310-8000-000000000000" } } |

  @operation:createEvent:400
  Scenario Outline: The actor holds type, id and act only
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": <actor>, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

    Examples:
      | actor                                                          |
      | { "type": "user", "id": "{alice.id}", "displayName": "Alice" } |
      | { "type": "user" }                                             |
      | { "type": "system", "id": "notes" }                            |
      | { "type": "product", "id": "notes" }                           |

  @operation:createEvent:400
  Scenario: An event has no source
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "source": "fundus-notes", "actor": { "type": "system" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createEvent:400
  Scenario: An id in the request is refused, since the platform assigns it
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createEvent:400
  Scenario: A delivery without an Idempotency-Key is refused
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createEvent:400
  Scenario: A time with an offset is refused, since every timestamp is UTC
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T11:00:00.000+01:00", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response value "/errors/0/source/pointer" is "/data/attributes/occurredAt"
    And the response matches the documented schema

  @operation:createEvent:400
  Scenario: A malformed event is a bad request
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created" } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createEvent:201
  Scenario: Events of a product that is not enabled any more reach no webhook, and again once it is enabled
    Given "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And the product "notes" is not enabled any more for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "disabled-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives no delivery of "notes.notebook.created"
    Given the product "notes" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "enabled-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "event"
    And the webhook receiver receives a delivery of "notes.notebook.created" whose "/id" is "{event}"

  @operation:createEvent:200
  @operation:createEvent:201
  Scenario: A retried delivery is recognised and creates no second event
    Given "alice" subscribed the webhook receiver of tenant "acme" to "notes.notebook.archived"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.archived", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "event"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "occurredAt": "2026-11-30T10:00:00.000Z", "actor": { "id": "notes", "type": "service_account" }, "type": "notes.notebook.archived" } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{event}"
    And the response matches the documented schema
    And the webhook receiver receives 1 deliveries of "notes.notebook.archived" with the same webhook-id

  @operation:createEvent:409
  @operation:createEvent:201
  Scenario: Another event under an Idempotency-Key already used conflicts
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7320-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:createEvent:201
  Scenario: The key of one producer does not block the same key of another
    Given the organization "acme" has the service account "invoices"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "notesEvent"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "x-invoices.invoice.paid", "actor": { "type": "service_account", "id": "{invoices.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "invoices" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/type" is "x-invoices.invoice.paid"

  @operation:createEvent:201
  Scenario: The same key in another organization is another event
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "acmeEvent"
    Given the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7320-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "globex"
    Then the response status is 201
    And the response value "/data/attributes/tenantId" is "{globex.id}"

  @operation:createEvent:422
  Scenario Outline: A service publishes only types that start with its slug
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "<type>", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/type"
    And the response matches the documented schema

    Examples:
      | type                        |
      | wiki.page.published         |
      | encyclopedia.page.published |
      | x-invoices.invoice.paid     |
      | platform.user.deactivated   |
      | platform.user.deleted       |

  @operation:createEvent:422
  Scenario Outline: A customer service publishes only types of its own
    Given the organization "acme" has the service account "invoices"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    And "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "<type>", "actor": { "type": "service_account", "id": "{invoices.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "invoices" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/type"
    And the response matches the documented schema

    Examples:
      | type                         |
      | platform.user.deleted        |
      | platform.tenant.purge_due    |
      | notes.notebook.created       |
      | x-expenses.claim.paid        |
      | x-invoices-eu.invoice.paid   |

  @operation:createEvent:403
  Scenario: A service account that belongs to no customer service delivers nothing
    Given the organization "acme" has the service account "robot" with the permissions "platform.manage_webhooks, platform.manage_services"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "x-invoices.invoice.paid", "actor": { "type": "system" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "robot" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createEvent:403
  Scenario: A personal session delivers nothing, not even the owner's
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "platform.user.deleted", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "alice" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createEvent:403
  Scenario: The account of a deleted customer service delivers nothing any more
    Given the organization "acme" has the service account "invoices"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    And "alice" sends GET "/api/platform/v1/organization/customer-services/{x-invoices.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-services/{x-invoices.id}" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists no relationship "tenant:{acme.id}#event_publisher@service_account:{invoices.id}"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "x-invoices.invoice.paid", "actor": { "type": "service_account", "id": "{invoices.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "invoices" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:createEvent:403
  Scenario: A service acting for its caller does not deliver events
    Given "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "notes-for-alice" uses the bearer token "{exchanged}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes-for-alice" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createEvent:403
  Scenario: A service acting for another service does not deliver events in its name
    Given the product "wiki" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}&audience=wiki
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "received"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic d2lraTp3aWtpLXRlc3Qtc2VjcmV0"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={received}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "wiki-for-notes" uses the bearer token "{exchanged}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "wiki-for-notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:createEvent:403
  Scenario: A service acting for the account of a customer service does not deliver events in its name
    Given the organization "acme" has the service account "invoices" with the permissions "notes.use"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    And "alice" signed in the service account "invoices" in "acme" with a new client secret
    And the service account "invoices" of "acme" got an access token for "notes" as "invoicesNotes"
    And "invoicesNotes" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "notes-for-invoices" uses the bearer token "{exchanged}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "x-invoices.invoice.paid", "actor": { "type": "service_account", "id": "{invoices.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes-for-invoices" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:createEvent:401
  Scenario: Without a credential nothing is delivered
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When I send POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:createEvent:401
  Scenario: A credential of another tenant is not accepted
    Given an organization "globex" with the owner "gina"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "globex"
    Then the response status is 401

  @operation:createEvent:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 429
