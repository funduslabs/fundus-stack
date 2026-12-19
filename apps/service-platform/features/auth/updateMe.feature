Feature: Change your own language and theme
  `PATCH /auth/me` sets the signed-in user's own `locale` and `theme`, with
  the `ETag` of `GET /auth/me` in `If-Match`. It needs no permission: the
  user is the session's, and only these two values change.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "locale": "de", "theme": "dark" } } }
      """

  @operation:updateMe:200
  Scenario: A user saves language and theme on their account
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.updated"
    And the request header "If-Match" is "{etag}"
    When "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/id" is "{bob.id}"
    And the response value "/data/attributes/locale" is "de"
    And the response value "/data/attributes/theme" is "dark"
    And the response has the header "ETag"
    And the webhook receiver receives a delivery of "platform.user.updated"
    And the delivery value "/data/changed" is "[\"locale\",\"theme\"]"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response value "/data/attributes/locale" is "de"
    And the response value "/data/attributes/theme" is "dark"

  @operation:updateMe:200
  Scenario: An admin sees the user's theme but cannot set it
    Given the request header "If-Match" is "{etag}"
    And "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "adminEtag"
    And the request header "If-Match" is "{adminEtag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "theme": "light" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/theme" is "dark"

  @operation:updateMe:200
  Scenario: The same values again change nothing
    Given the request header "If-Match" is "{etag}"
    And "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    And I remember the response header "ETag" as "saved"
    And the request header "If-Match" is "{saved}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "locale": "de" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{saved}"

  @operation:updateMe:400
  Scenario Outline: Only the listed values of the two preferences are accepted
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": <attributes> } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

    Examples:
      | attributes                     |
      | { "locale": "fr" }             |
      | { "theme": "sepia" }           |
      | { "theme": null }              |
      | { "displayName": "Robert" }    |
      | { "status": "deactivated" }    |
      | { "isBreakGlass": true }         |

  @operation:updateMe:422
  Scenario: Another user's id does not widen the selection
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{alice.id}", "attributes": { "locale": "de" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/id"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response has no value "/data/attributes/theme"

  @operation:updateMe:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"

  @operation:updateMe:428
  Scenario: A change without If-Match is refused
    When "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 428

  @operation:updateMe:401
  Scenario: A change needs a session
    Given the request header "If-Match" is "{etag}"
    When I send PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateMe:403
  Scenario: A write of another origin is refused
    Given the request header "If-Match" is "{etag}"
    And the request header "Origin" is "https://evil.example"
    When "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:updateMe:404
  Scenario: A host without a tenant is not found
    Given the request header "If-Match" is "{etag}"
    And the request header "Host" is "nobody-{scenario}.platform.test"
    When "bob" sends PATCH "/api/platform/v1/auth/me"
    Then the response status is 404

  @operation:updateMe:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "bob" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 429
