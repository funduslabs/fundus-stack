Feature: Deliver an event of a product
  Products hand the events of their outbox to the platform with their
  product credential. The tenant and the producing product come from the
  credential, the type must start with the product's slug, and
  the id from the product's outbox makes retries idempotent. Accepted
  events are forwarded to the organization's webhooks while the product is
  enabled for it.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"

  Scenario: A product delivers an event, which reaches the organization's webhooks
    Given "alice" subscribed the webhook receiver of tenant "acme" to "notes.*"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response value "/data/id" is "01900000-000c-7000-8000-0000{scenario}"
    And the response value "/data/attributes/tenantId" is "{acme.id}"
    And the response value "/data/attributes/receivedAt" matches "^20"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "notes.notebook.created" whose "/id" is "01900000-000c-7000-8000-0000{scenario}"
    And the delivery object "" has only the members "actor,audience,data,id,occurredAt,tenantId,type"
    And the delivery value "/tenantId" is "{acme.id}"
    And the delivery value "/data/notebookId" is "01900000-001e-7310-8000-000000000000"

  Scenario: A pseudonymised event keeps its pseudonym on the way to the webhooks
    Given "alice" subscribed the webhook receiver of tenant "acme" to "notes.*"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "notes.notebook.created" whose "/id" is "01900000-000c-7000-8000-0000{scenario}"
    And the delivery value "/actor/id" is "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p"

  Scenario Outline: A pseudonymous actor must be a user with a pseudonym as id and no act
    Given the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": <actor>, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

    Examples:
      | actor                                                                                    |
      | { "type": "service_account", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p" }                    |
      | { "type": "user", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2" }                                |
      | { "type": "user", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p", "act": { "sub": "01900000-0011-7310-8000-000000000000" } }    |

  Scenario Outline: The actor holds type, id and act only
    Given the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": <actor>, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

    Examples:
      | actor                                                         |
      | { "type": "user", "id": "{alice.id}", "displayName": "Alice" } |
      | { "type": "user" }                                            |
      | { "type": "system", "id": "notes" }                           |
      | { "type": "product", "id": "notes" }                                 |

  Scenario: An event has no source
    Given the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "source": "fundus-notes", "actor": { "type": "system" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Events of a product that is not enabled any more reach no webhook, and again once it is enabled
    Given "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And the product "notes" is not enabled any more for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives no delivery of "notes.notebook.created"
    Given the product "notes" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7616-8761-696e{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7320-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives a delivery of "notes.notebook.created" whose "/id" is "01900000-000c-7616-8761-696e{scenario}"

  Scenario: A retried delivery is recognised and not forwarded again
    Given "alice" subscribed the webhook receiver of tenant "acme" to "notes.notebook.archived"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.archived", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "occurredAt": "2026-11-30T10:00:00.000Z", "actor": { "id": "notes", "type": "service_account" }, "type": "notes.notebook.archived" } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "01900000-000c-7000-8000-0000{scenario}"
    And the response matches the documented schema
    And the webhook receiver receives 1 deliveries of "notes.notebook.archived" with the same webhook-id

  Scenario: Another event under an id already used conflicts
    Given the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7320-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  Scenario Outline: Only types that start with the slug of the sending service are accepted
    Given the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "<type>", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/type"
    And the response matches the documented schema

    Examples:
      | type                        |
      | wiki.page.published         |
      | encyclopedia.page.published |
      | platform.user.deactivated   |
      | platform.user.deleted       |

  Scenario: A product forwarding its caller's JWT does not deliver events
    Given "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And "notes-for-alice" uses the bearer token "{forwarded}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes-for-alice" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response matches the documented schema

  Scenario: A malformed event is a bad request
    Given the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created" } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: A session is no product credential
    Given the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "alice" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 401

  Scenario: A credential of another tenant is not accepted
    Given an organization "globex" with the owner "gina"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "globex"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 429
