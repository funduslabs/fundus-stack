Feature: Trace context of events
  One trace follows a request over the outbox to the services of the
  installation that handle its event (policy § 10.7): every event carries
  the `traceparent` of the span that published it, a service's from the
  body of `POST /events`, else of the request. The outbox handles every
  message and the delivery worker makes every attempt in a span of its own
  that continues that trace and links to it. A delivery to an internal
  subscriber carries the event's `traceparent` in its body and the span of
  the attempt as its `traceparent` header. A delivery to a tenant
  subscription and the realtime channel carry neither `traceparent` nor
  `tracestate`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: One trace follows a request over the outbox to an internal subscriber
    Given "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request header "traceparent" is "00-000000000000000000000000{scenario}-b7ad6b7169203331-01"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the internal subscriber "wiki" receives a signed delivery of "platform.user.deleted" whose "/data/userId" is "{bob.id}"
    And the internal subscriber delivery value "/traceparent" is in the trace "000000000000000000000000{scenario}"
    And the internal subscriber delivery header "traceparent" names the span "webhook.delivery" of the trace "000000000000000000000000{scenario}"
    And the OTLP collector receives the span "outbox.event" of the trace "000000000000000000000000{scenario}" with a link to its parent
    And the OTLP collector receives the span "webhook.delivery" of the trace "000000000000000000000000{scenario}" with a link to its parent

  Scenario: A delivery to a tenant subscription carries no trace context
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.team.created"
    And the request header "traceparent" is "00-000000000000000000000000{scenario}-b7ad6b7169203331-01"
    And the request header "tracestate" is "fundus=internal"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Traced", "externalId": "grp-{scenario}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives a delivery of "platform.team.created"
    And the delivery has no header "traceparent"
    And the delivery has no header "tracestate"
    And the delivery has no value "/traceparent"
    And the OTLP collector receives the span "webhook.delivery" of the trace "000000000000000000000000{scenario}" with a link to its parent

  Scenario: A service's event continues the trace of the span that published it, and the realtime channel carries none
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "notes.notebook.created"
    When "alice" opens the event stream of tenant "acme"
    Then the response status is 200
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ], "traceparent": "00-000000000000000000000000{scenario}-b7ad6b7169203331-01" } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the OTLP collector receives the span "outbox.event" of the trace "000000000000000000000000{scenario}" with the parent "b7ad6b7169203331" and a link to it
    And "alice" receives the event "notes.notebook.created"
    And the streamed event has no value "/traceparent"
    And the webhook receiver receives a delivery of "notes.notebook.created"
    And the delivery has no header "traceparent"
    And the delivery has no value "/traceparent"

  Scenario: A service's event without trace context continues the trace of its delivery
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request header "traceparent" is "00-000000000000000000000000{scenario}-b7ad6b7169203331-01"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" } } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the OTLP collector receives the span "outbox.event" of the trace "000000000000000000000000{scenario}" with a link to its parent

  Scenario: A malformed traceparent of a service's event is refused
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "outbox-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": {}, "traceparent": "00-not-a-trace" } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
