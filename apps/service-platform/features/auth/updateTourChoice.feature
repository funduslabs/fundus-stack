Feature: Choose between a guided tour and exploring alone
  `PATCH /auth/me/tour-choice` stores what the owner of a demo answered, with
  the `ETag` of `GET /auth/me/tour-choice` in `If-Match`. It needs no
  permission: the user is the session's, and nobody can answer for another one.

  Background:
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    And "alice" sends GET "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    And I remember the response header "ETag" as "etag"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "tour-choices", "id": "{alice.id}", "attributes": { "choice": "exploration" } } }
      """

  @smoke @operation:updateTourChoice:200 @event:platform.tour_choice.updated
  Scenario: The answer is stored, can be changed, and its event names nobody
    Given the request header "If-Match" is "{etag}"
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/isAsked" is "false"
    And the response value "/data/attributes/choice" is "exploration"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tour_choice.updated" whose "/data/choice" is "exploration"
    And the internal subscriber delivery value "/tenantId" is "{tryout.id}"
    And the internal subscriber delivery value "/actor" is "{\"type\":\"system\"}"
    And the internal subscriber delivery value "/data" is "{\"choice\":\"exploration\"}"
    # In another browser the question does not come again.
    Given "alice" signs in to "tryout" again
    When "alice" sends GET "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response value "/data/attributes/isAsked" is "false"
    And the response value "/data/attributes/choice" is "exploration"
    And I remember the response header "ETag" as "answered"
    Given the request header "If-Match" is "{answered}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "tour-choices", "id": "{alice.id}", "attributes": { "choice": "tour" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 200
    And the response value "/data/attributes/choice" is "tour"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tour_choice.updated" whose "/data/choice" is "tour"

  @operation:updateTourChoice:200
  Scenario: The same answer again changes nothing
    Given the request header "If-Match" is "{etag}"
    And "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    And I remember the response header "ETag" as "answered"
    And the request header "If-Match" is "{answered}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "tour-choices", "id": "{alice.id}", "attributes": { "choice": "exploration" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 200
    And the response header "ETag" is "{answered}"
    And the internal subscriber "service-operator" receives exactly 1 deliveries of "platform.tour_choice.updated"

  @operation:updateTourChoice:422 @operation:updateTourChoice:409
  Scenario: Nobody answers for another user, not even another owner
    Given the organization "tryout" has the owner "carl"
    And the request header "If-Match" is "{etag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "tour-choices", "id": "{alice.id}", "attributes": { "choice": "exploration" } } }
      """
    When "carl" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 422
    And the error source pointer is "/data/id"
    And the response matches the documented schema
    # Their own id does not help either: a colleague is never asked.
    Given the request header "If-Match" is "{etag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "tour-choices", "id": "{carl.id}", "attributes": { "choice": "exploration" } } }
      """
    When "carl" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response value "/data/attributes/isAsked" is "true"

  @operation:updateTourChoice:409
  Scenario: A tenant that is no demo stores no answer
    Given an organization "acme" with the owner "dora"
    And the request header "If-Match" is "{etag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "tour-choices", "id": "{dora.id}", "attributes": { "choice": "tour" } } }
      """
    When "dora" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "acme"
    Then the response status is 409
    And the internal subscriber "service-operator" receives no delivery of "platform.tour_choice.updated" for tenant "acme"

  @operation:updateTourChoice:400
  Scenario Outline: Only the two answers are accepted
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tour-choices", "id": "{alice.id}", "attributes": <attributes> } }
      """
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 400
    And the response matches the documented schema

    Examples:
      | attributes                              |
      | { }                                     |
      | { "choice": "open" }                    |
      | { "choice": null }                      |
      | { "choice": "tour", "isAsked": true }   |

  @operation:updateTourChoice:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 412
    And the response is the error "precondition_failed"

  @operation:updateTourChoice:428
  Scenario: An answer without If-Match is refused
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 428

  @operation:updateTourChoice:401
  Scenario: An answer needs a session
    Given the request header "If-Match" is "{etag}"
    When I send PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateTourChoice:403
  Scenario: A write of another origin is refused
    Given the request header "If-Match" is "{etag}"
    And the request header "Origin" is "https://evil.example"
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:updateTourChoice:404
  Scenario: A host without a tenant is not found
    Given the request header "If-Match" is "{etag}"
    And the request header "Host" is "nobody-{scenario}.platform.test"
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice"
    Then the response status is 404

  @operation:updateTourChoice:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends PATCH "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 429
