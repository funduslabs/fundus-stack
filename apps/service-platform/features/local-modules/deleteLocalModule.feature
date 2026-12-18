Feature: Delete a local module
  A user with `platform.develop_modules` removes a local module they entered,
  with the ETag they last read. Another user's local module is not found, and
  the slug can be entered again afterwards.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.develop_modules" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And I remember the response value "/data/id" as "module"
    And I remember the response header "ETag" as "etag"

  @operation:deleteLocalModule:204
  Scenario: A user removes a local module and enters the slug again
    Given the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    When "bob" sends GET "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response lists 0 resources
    Given the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 201

  @operation:deleteLocalModule:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "bob" sends DELETE "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteLocalModule:428
  Scenario: Deleting without If-Match is refused
    When "bob" sends DELETE "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:deleteLocalModule:404
  Scenario: An unknown local module is not found
    Given the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/auth/local-modules/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteLocalModule:404
  Scenario: The local module of another user is not found
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:deleteLocalModule:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "carl"
    And the request header "If-Match" is "{etag}"
    When "carl" sends DELETE "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:deleteLocalModule:401
  Scenario: Without a session nobody deletes it
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteLocalModule:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
