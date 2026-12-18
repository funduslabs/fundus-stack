Feature: List customer modules
  Admins with `platform.manage_modules` list the customer modules of their
  organization in the order of their registration unless they sort otherwise,
  filtered by status and paged.

  Background:
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "url": "https://orders.acme.example.com", "name": "Orders" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And I remember the response value "/data/id" as "invoices"

  @operation:listCustomerModules:200
  Scenario: An owner lists the customer modules in the order of their registration
    When "alice" sends GET "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{orders},{invoices}" in this order
    And the response value "/data/0/attributes/name" is "Orders"
    And the response matches the documented schema

  @operation:listCustomerModules:200
  Scenario: By slug and only disabled ones
    When "alice" sends GET "/api/platform/v1/organization/customer-modules?sort=slug" to tenant "acme"
    Then the response lists the resources "{invoices},{orders}" in this order
    When "alice" sends GET "/api/platform/v1/organization/customer-modules?filter[status]=disabled&fields[customer-modules]=status" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{invoices}" in this order
    And the response value "/data/0/attributes/status" is "disabled"
    And the response has no value "/data/0/attributes/url"

  @operation:listCustomerModules:200
  Scenario: Pages follow each other
    When "alice" sends GET "/api/platform/v1/organization/customer-modules?page[size]=1" to tenant "acme"
    Then the response lists the resources "{orders}" in this order
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "{invoices}" in this order

  @operation:listCustomerModules:403
  Scenario: A member without the permission is refused
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listCustomerModules:400
  Scenario: An unknown sort field is a bad request
    When "alice" sends GET "/api/platform/v1/organization/customer-modules?sort=url" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listCustomerModules:401
  Scenario: Without a session nobody lists
    When I send GET "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listCustomerModules:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
