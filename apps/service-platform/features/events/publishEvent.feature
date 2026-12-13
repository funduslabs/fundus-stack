Feature: Deliver an event of a product
  Products hand the events of their outbox to the platform with their
  product credential. Tenant and source come from the credential, the
  type must be one the product's accepted manifest declares under its
  event prefix (which may differ from its namespace), and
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
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "nbk_1" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response value "/data/id" is "evt_{scenario}"
    And the response value "/data/attributes/source" is "fundus-notes"
    And the response value "/data/attributes/tenantId" is "{acme.id}"
    And the response value "/data/attributes/receivedAt" matches "^20"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "notes.notebook_created" whose "/id" is "evt_{scenario}"
    And the delivery value "/source" is "fundus-notes"
    And the delivery value "/tenantId" is "{acme.id}"
    And the delivery value "/data/notebookId" is "nbk_1"

  Scenario: A pseudonymised event keeps its pseudonym and marker on the way to the webhooks
    Given "alice" subscribed the webhook receiver of tenant "acme" to "notes.*"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "user", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p", "pseudonymous": true }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "nbk_1" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/actor/pseudonymous" is "true"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "notes.notebook_created" whose "/id" is "evt_{scenario}"
    And the delivery value "/actor/id" is "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p"
    And the delivery value "/actor/pseudonymous" is "true"

  Scenario Outline: A pseudonymous actor must be a user with a pseudonym as id and no act
    Given the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": <actor>, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

    Examples:
      | actor                                                                         |
      | { "type": "user", "id": "{alice.id}", "pseudonymous": true }                  |
      | { "type": "service_account", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p", "pseudonymous": true } |
      | { "type": "user", "pseudonymous": true }                                      |
      | { "type": "user", "id": "psn_0a1b2c3d4e5f6g7h8j9k0m1n2p", "act": "app_1", "pseudonymous": true } |

  Scenario: Events of a product that is not enabled any more reach no webhook, and again once it is enabled
    Given "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And the product "notes" is not enabled any more for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "nbk_1" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives no delivery of "notes.notebook_created"
    Given the product "notes" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_again{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "nbk_2" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives a delivery of "notes.notebook_created" whose "/id" is "evt_again{scenario}"

  Scenario: A retried delivery is recognised and not forwarded again
    Given "alice" subscribed the webhook receiver of tenant "acme" to "notes.notebook_archived"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_archived", "actor": { "type": "product", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "nbk_1" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "data": { "notebookId": "nbk_1" }, "occurredAt": "2026-11-30T10:00:00.000Z", "actor": { "id": "notes", "type": "product" }, "type": "notes.notebook_archived" } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "evt_{scenario}"
    And the response matches the documented schema
    And the webhook receiver receives 1 deliveries of "notes.notebook_archived" with the same webhook-id

  Scenario: Another event under an id already used conflicts
    Given the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "product", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "nbk_1" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "product", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "nbk_2" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  Scenario: A product whose event prefix differs from its namespace delivers under its prefix
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "encyclopedia.*"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "encyclopedia.page_published", "actor": { "type": "product", "id": "wiki" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "pageId": "pge_1" } } } }
      """
    When "wiki" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/source" is "fundus-wiki"
    And the webhook receiver receives a delivery of "encyclopedia.page_published" whose "/id" is "evt_{scenario}"
    Given the request body is:
      """
      { "data": { "type": "events", "id": "evt_b{scenario}", "attributes": { "type": "wiki.page_published", "actor": { "type": "product", "id": "wiki" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "wiki" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/type"

  Scenario Outline: Only the types the product's accepted manifest declares are accepted
    Given the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "<type>", "actor": { "type": "product", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/type"
    And the response matches the documented schema

    Examples:
      | type                  |
      | notes.page_created    |
      | wiki.page_published   |
      | encyclopedia.page_published |
      | notes.notebook_copied |
      | user.deactivated      |
      | user.deleted          |

  Scenario: A product forwarding its caller's JWT does not deliver events
    Given "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And "notes-for-alice" uses the bearer token "{forwarded}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes-for-alice" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response matches the documented schema

  Scenario: A malformed event is a bad request
    Given the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook_created" } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: A session is no product credential
    Given the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "product", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "alice" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 401

  Scenario: A credential of another tenant is not accepted
    Given an organization "globex" with the owner "gina"
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "product", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "globex"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "events", "id": "evt_{scenario}", "attributes": { "type": "notes.notebook_created", "actor": { "type": "product", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {} } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 429
