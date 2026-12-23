Feature: List the modules of the user interface
  The host loads the modules of an organization from one list in a fixed
  order: first the modules of the installation (products whose configuration
  names a module address) that are enabled for the organization, in the order
  of the configuration, then the active customer modules in the order of their
  registration. Where an extension point takes only one plugin, the first
  module in this order wins, so the order is the same on every page load.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @smoke @operation:listModules:200
  Scenario: Modules of the installation come first in the order of the configuration, then the customer modules in the order of registration
    Given the product "wiki" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "name": "Orders", "description": "Order entry.", "url": "https://orders.acme.example.com" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "name": "Invoices", "url": "https://invoices.acme.example.com" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    When "bob" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "notes,wiki,x-orders,x-invoices" in this order
    And the response value "/data/0/type" is "modules"
    And the response value "/data/0/attributes/source" is "installation"
    And the response value "/data/0/attributes/position" is "0"
    And the response value "/data/2/attributes/name" is "Orders"
    And the response value "/data/2/attributes/description" is "Order entry."
    And the response value "/data/2/attributes/source" is "tenant"
    And the response value "/data/3/attributes/position" is "3"
    And the response has no value "/data/0/attributes/url"
    And the response has no value "/data/2/attributes/url"
    And the response matches the documented schema

  @operation:listModules:200
  Scenario: A product that is not enabled is missing, and so is one without a module address
    Given the product "notes" is enabled for the organization "acme"
    And the product "wonky" is enabled for the organization "acme"
    When "bob" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "notes" in this order

  @operation:listModules:200
  Scenario: A product that is not enabled any more is missing again
    Given the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And the product "notes" is not enabled any more for the organization "acme"
    When "bob" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response lists the resources "wiki" in this order

  @operation:listModules:200
  Scenario: A customer module that is switched off is missing until it is switched on
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "name": "Orders", "url": "https://orders.acme.example.com", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And I remember the response header "ETag" as "etag"
    When "bob" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response lists 0 resources
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{orders}", "attributes": { "status": "active" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{orders}" to tenant "acme"
    When "bob" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response lists the resources "x-orders" in this order

  @operation:listModules:200
  Scenario: The customer modules of another organization are not listed
    Given an organization "globex" with the owner "gary"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "name": "Orders", "url": "https://orders.globex.example.com" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-modules" to tenant "globex"
    When "bob" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response lists 0 resources

  @operation:listModules:200
  Scenario: The list is paged and can be read from the end
    Given the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    When "bob" sends GET "/api/platform/v1/organization/modules?page[size]=1" to tenant "acme"
    Then the response lists the resources "notes" in this order
    And I remember the response value "/links/next" as "next"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "wiki" in this order
    When "bob" sends GET "/api/platform/v1/organization/modules?sort=-position&fields[modules]=source" to tenant "acme"
    Then the response lists the resources "wiki,notes" in this order
    And the response value "/data/0/attributes/source" is "installation"
    And the response has no value "/data/0/attributes/name"

  @operation:listModules:400
  Scenario: Only declared query parameters are accepted
    When "bob" sends GET "/api/platform/v1/organization/modules?sort=name" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listModules:403
  Scenario: A service account without the permission gets forbidden
    Given the organization "acme" has the service account "robot"
    When "robot" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listModules:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:listModules:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
