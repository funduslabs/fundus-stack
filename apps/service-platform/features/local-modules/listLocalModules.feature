Feature: List the local modules
  A user with `platform.develop_modules` lists the local modules they entered,
  by slug unless they sort otherwise, and paged. A local module is returned
  only for the user who entered it.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.develop_modules" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-orders", "url": "http://localhost:5174" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173", "isEnabled": false } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And I remember the response value "/data/id" as "invoices"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-alice", "url": "http://localhost:5175" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And I remember the response value "/data/id" as "alices"

  @operation:listLocalModules:200
  Scenario: A user lists their own local modules by slug
    When "bob" sends GET "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{invoices},{orders}" in this order
    And the response matches the documented schema

  @operation:listLocalModules:200
  Scenario: The local modules of another user are not returned
    When "alice" sends GET "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response lists the resources "{alices}" in this order

  @operation:listLocalModules:200
  Scenario: Oldest first and only some attributes
    When "bob" sends GET "/api/platform/v1/auth/local-modules?sort=createdAt&fields[local-modules]=isEnabled" to tenant "acme"
    Then the response lists the resources "{orders},{invoices}" in this order
    And the response value "/data/1/attributes/isEnabled" is "false"
    And the response has no value "/data/1/attributes/url"

  @operation:listLocalModules:200
  Scenario: Pages follow each other
    When "bob" sends GET "/api/platform/v1/auth/local-modules?page[size]=1" to tenant "acme"
    Then the response lists the resources "{invoices}" in this order
    And I remember the response value "/links/next" as "next"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "{orders}" in this order

  @operation:listLocalModules:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "carl"
    When "carl" sends GET "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listLocalModules:400
  Scenario: An unknown sort field is a bad request
    When "bob" sends GET "/api/platform/v1/auth/local-modules?sort=url" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listLocalModules:401
  Scenario: Without a session nobody lists
    When I send GET "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listLocalModules:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
