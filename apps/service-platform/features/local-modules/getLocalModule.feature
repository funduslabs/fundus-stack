Feature: Get a local module
  A user with `platform.develop_modules` reads one local module they entered,
  with the ETag that a change or a deletion needs. A local module of another
  user is not found.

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

  @operation:getLocalModule:200
  Scenario: A user reads their local module with the ETag of its last change
    When "bob" sends GET "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response value "/data/attributes/url" is "http://localhost:5173"
    And the response header "ETag" is "{etag}"
    And the response matches the documented schema

  @operation:getLocalModule:200
  Scenario: The ETag that was read switches the module off
    When "bob" sends GET "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    And I remember the response header "ETag" as "read"
    And the request header "If-Match" is "{read}"
    And the request body is:
      """
      { "data": { "type": "local-modules", "id": "{module}", "attributes": { "isEnabled": false } } }
      """
    And "bob" sends PATCH "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "false"

  @operation:getLocalModule:404
  Scenario: An unknown local module is not found
    When "bob" sends GET "/api/platform/v1/auth/local-modules/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getLocalModule:404
  Scenario: The local module of another user is not found
    When "alice" sends GET "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:getLocalModule:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "carl"
    When "carl" sends GET "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:getLocalModule:401
  Scenario: Without a session nobody reads it
    When I send GET "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getLocalModule:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/auth/local-modules/{module}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
