Feature: Get a customer module
  Admins with `platform.manage_modules` read one customer module of their
  organization with the ETag that changing or removing it needs. A module of
  another organization is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And I remember the response value "/data/id" as "module"

  @operation:getCustomerModule:200
  Scenario: An owner reads a customer module
    When "alice" sends GET "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{module}"
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response value "/data/attributes/url" is "https://invoices.acme.example.com"
    And the response value "/data/attributes/status" is "active"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getCustomerModule:200
  Scenario: Sparse fieldsets leave out attributes
    When "alice" sends GET "/api/platform/v1/organization/customer-modules/{module}?fields[customer-modules]=slug" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response has no value "/data/attributes/url"

  @operation:getCustomerModule:404
  Scenario: An unknown module is not found
    When "alice" sends GET "/api/platform/v1/organization/customer-modules/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getCustomerModule:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:getCustomerModule:401
  Scenario: Without a session nobody reads it
    When I send GET "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getCustomerModule:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
