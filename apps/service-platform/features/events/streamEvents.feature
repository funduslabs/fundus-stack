Feature: Stream realtime events
  Signed-in principals open a server-sent event stream of their
  organization. Events with an `audience` reach the streams whose
  principal matches an entry: anyone of the organization (`tenant`), the
  user itself (`user`), members of a team (`team`) or whoever holds a
  permission on a resource (`permission`, checked in SpiceDB). Replicas
  share the events through Valkey; the channel may lose events. Platform
  events reach whoever administers what they are about (the permission
  that manages it) and the users, service accounts and teams they are
  about. The stream ends once its session or token was signed out, revoked
  or expired: through the gateway, which opened it with a JWT and closes it
  then (policy § 9.5 (2)).

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"

  @smoke @operation:streamEvents:200
  Scenario: An event for the whole organization reaches every stream of it
    When "alice" opens the event stream of tenant "acme"
    Then the response status is 200
    And the response content type is "text/event-stream"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-1-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "event"
    And "alice" receives the event "notes.notebook.created"
    And the streamed event value "/id" is "{event}"
    And the streamed event value "/tenantId" is "{acme.id}"
    And the streamed event value "/data/notebookId" is "01900000-001e-7310-8000-000000000000"

  @operation:streamEvents:200
  Scenario: An event for one user reaches only that user
    When "alice" opens the event stream of tenant "acme"
    And "bob" opens the event stream of tenant "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-2-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "user", "id": "{bob.id}" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then "bob" receives the event "notes.notebook.created"
    And "alice" receives no event "notes.notebook.created"

  @operation:streamEvents:200
  Scenario: An event for a team reaches its members
    Given "alice" created the team "devs" in "acme"
    And "alice" added "bob" to the team "devs" in "acme"
    When "alice" opens the event stream of tenant "acme"
    And "bob" opens the event stream of tenant "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-3-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "team", "id": "{devs.id}" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then "bob" receives the event "notes.notebook.created"
    And "alice" receives no event "notes.notebook.created"

  @operation:streamEvents:200
  Scenario: An event for a permission reaches those who hold it
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "reader", "subject": "user:{alice.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "reader", "subject": "user:{bob.id}" } }
      ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    When "alice" opens the event stream of tenant "acme"
    And "bob" opens the event stream of tenant "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-4-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.archived", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "nbk_{scenario}" }, "audience": [ { "kind": "permission", "resource": "notes/notebook:nbk_{scenario}", "permission": "read" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then "alice" receives the event "notes.notebook.archived"
    And "bob" receives no event "notes.notebook.archived"

  @operation:streamEvents:200
  Scenario: A stream asks for some event types only
    When "alice" opens the event stream "/api/platform/v1/events?types=notes.notebook.archived" of tenant "acme"
    Then the response status is 200
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-5-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-6-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.archived", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then "alice" receives the event "notes.notebook.archived"
    And "alice" receives no event "notes.notebook.created"

  @operation:streamEvents:200
  Scenario: Events without an audience and events of other organizations do not reach a stream
    Given an organization "globex" with the owner "gary"
    When "gary" opens the event stream of tenant "globex"
    And "alice" opens the event stream of tenant "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-7-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-8-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.archived", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" } } } }
      """
    And "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then "alice" receives the event "notes.notebook.created"
    And "gary" receives no event "notes.notebook.created"
    And "alice" receives no event "notes.notebook.archived"

  @operation:streamEvents:200
  Scenario: A platform event reaches those who administer what it is about
    When "alice" opens the event stream of tenant "acme"
    And "bob" opens the event stream of tenant "acme"
    And "alice" created the team "quiet" in "acme"
    Then "alice" receives the event "platform.team.created"
    And the streamed event value "/audience/0/permission" is "platform_manage_teams"
    And "bob" receives no event "platform.team.created"

  @operation:streamEvents:200
  @event:platform.team.member_added
  Scenario: A platform event reaches the members of its team
    Given "alice" created the team "devs" in "acme"
    When "bob" opens the event stream of tenant "acme"
    And "alice" added "bob" to the team "devs" in "acme"
    Then "bob" receives the event "platform.team.member_added"
    And the streamed event value "/data/memberId" is "{bob.id}"

  @operation:streamEvents:200
  Scenario: A stream that receives no event for more than 30 s stays open
    When "alice" opens the event stream of tenant "acme"
    And 31 seconds pass
    Then the event stream of "alice" is open
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "delivery-9-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "service_account", "id": "notes" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then "alice" receives the event "notes.notebook.created"

  @operation:streamEvents:200
  Scenario: A stream ends when its session is signed out
    When "alice" opens the event stream of tenant "acme"
    And "bob" opens the event stream of tenant "acme"
    And "alice" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the event stream of "alice" ends
    And the event stream of "bob" is open

  @operation:streamEvents:200
  Scenario: A stream ends when an admin revokes its session
    When "bob" opens the event stream of tenant "acme"
    And "alice" opens the event stream of tenant "acme"
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the event stream of "bob" ends
    And the event stream of "alice" is open

  @operation:streamEvents:200
  Scenario: A stream ends when its user is deactivated
    When "bob" opens the event stream of tenant "acme"
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the event stream of "bob" ends

  @operation:streamEvents:401
  Scenario: Without a session nobody streams
    When I send GET "/api/platform/v1/events" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:streamEvents:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/events" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
