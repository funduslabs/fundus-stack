Feature: List customer services
  Admins with `platform.manage_services` list the customer services of their
  organization, by slug unless they sort otherwise, filtered by status and
  paged.

  Background:
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "https://orders.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "invoices"

  @operation:listCustomerServices:200
  Scenario: An owner lists the customer services by slug
    When "alice" sends GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{invoices},{orders}" in this order
    And the response matches the documented schema

  @operation:listCustomerServices:200
  Scenario: Oldest first and only disabled ones
    When "alice" sends GET "/api/platform/v1/organization/customer-services?sort=createdAt" to tenant "acme"
    Then the response lists the resources "{orders},{invoices}" in this order
    When "alice" sends GET "/api/platform/v1/organization/customer-services?filter[status]=disabled&fields[customer-services]=status" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{invoices}" in this order
    And the response value "/data/0/attributes/status" is "disabled"
    And the response has no value "/data/0/attributes/url"

  @operation:listCustomerServices:200
  Scenario: Pages follow each other
    When "alice" sends GET "/api/platform/v1/organization/customer-services?page[size]=1" to tenant "acme"
    Then the response lists the resources "{invoices}" in this order
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "{orders}" in this order

  @operation:listCustomerServices:403
  Scenario: A member without the permission is refused
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listCustomerServices:400
  Scenario: An unknown sort field is a bad request
    When "alice" sends GET "/api/platform/v1/organization/customer-services?sort=url" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listCustomerServices:401
  Scenario: Without a session nobody lists
    When I send GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listCustomerServices:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
