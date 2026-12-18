Feature: Get a customer service
  Admins with `platform.manage_services` read one customer service of their
  organization with the ETag that changing or removing it needs. A service of
  another organization is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "service"

  @operation:getCustomerService:200
  Scenario: An owner reads a customer service
    When "alice" sends GET "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{service}"
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response value "/data/attributes/url" is "https://invoices.acme.example.com"
    And the response value "/data/attributes/status" is "active"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getCustomerService:200
  Scenario: Sparse fieldsets leave out attributes
    When "alice" sends GET "/api/platform/v1/organization/customer-services/{service}?fields[customer-services]=slug" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response has no value "/data/attributes/url"

  @operation:getCustomerService:404
  Scenario: An unknown service is not found
    When "alice" sends GET "/api/platform/v1/organization/customer-services/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getCustomerService:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:getCustomerService:401
  Scenario: Without a session nobody reads it
    When I send GET "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getCustomerService:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
