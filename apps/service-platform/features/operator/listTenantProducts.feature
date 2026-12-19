Feature: List the products and extensions of a tenant
  `GET /tenants/{tenantId}/products` shows operators every product and
  enterprise extension of the installation with whether the tenant has it
  enabled, and for each enabled one how many active users hold `<slug>.use`,
  as a number and never with names.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"

  @operation:listTenantProducts:200
  Scenario: An operator sees which products are enabled and how many users may use them
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products?filter[isEnabled]=true"
    Then the response status is 200
    And the response matches the documented schema
    And the response lists the resources "notes" in this order
    And the response body contains:
      """
      { "data": [{ "type": "products", "id": "notes", "attributes": { "isEnabled": true, "activeUsers": 2 } }] }
      """

  @operation:listTenantProducts:200
  Scenario: Products that are not enabled have no number of users
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products?filter[isEnabled]=false&page[size]=1&sort=name"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/0/attributes/isEnabled" is "false"
    And the response value "/data/0/attributes/enabledAt" is "null"
    And the response value "/data/0/attributes/activeUsers" is "null"

  @operation:listTenantProducts:200
  Scenario: Every product of the installation is listed in pages
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products?page[size]=4"
    Then the response status is 200
    And I remember the response value "/links/next" as "next"
    When "olga" sends GET "{next}"
    Then the response status is 200
    And the response matches the documented schema

  Scenario: A user who lost the permission or was deactivated is not counted
    Given "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response status is 200
    And the response value "/data/attributes/activeUsers" is "1"

  @operation:listTenantProducts:400
  Scenario: A query that does not fit is rejected
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products?filter[isEnabled]=maybe"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listTenantProducts:404
  Scenario: An unknown tenant is not found
    When "olga" sends GET "/api/platform/v1/tenants/01900000-0001-7756-8e6b-6e6f776e0000/products"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: Tenant origins do not serve the list
    When "alice" sends GET "/api/platform/v1/tenants/{acme.id}/products" to tenant "acme"
    Then the response status is 404

  @operation:listTenantProducts:401
  Scenario: Listing the products of a tenant needs an operator session
    When I send GET "/api/platform/v1/tenants/{acme.id}/products"
    Then the response status is 401
    And the response matches the documented schema

  @operation:listTenantProducts:403
  Scenario: Listing the products of a tenant needs the permission operator
    Given "otto" is signed in as an operator who does not hold the permission operator
    When "otto" sends GET "/api/platform/v1/tenants/{acme.id}/products"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listTenantProducts:429
  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products"
    Then the response status is 429
    And the response matches the documented schema
