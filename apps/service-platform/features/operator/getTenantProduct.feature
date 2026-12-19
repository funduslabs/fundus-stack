Feature: Read a product of a tenant
  `GET /tenants/{tenantId}/products/{id}` shows operators one product or
  enterprise extension for a tenant, with its `ETag` for the `PATCH` that
  enables or disables it.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"

  @operation:getTenantProduct:200
  Scenario: An operator reads an enabled product
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response body contains:
      """
      { "data": { "type": "products", "id": "notes", "attributes": { "isEnabled": true, "activeUsers": 1 } } }
      """

  @operation:getTenantProduct:200
  Scenario: The number of users does not change the ETag
    Given "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    And I remember the response header "ETag" as "etag"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response value "/data/attributes/activeUsers" is "2"
    And the response header "ETag" is "{etag}"

  @operation:getTenantProduct:200
  Scenario: A product that is not enabled has no number of users
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "false"
    And the response value "/data/attributes/activeUsers" is "null"

  @operation:getTenantProduct:200
  Scenario: Sparse fieldsets keep only the requested attributes
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes?fields[products]=isEnabled"
    Then the response status is 200
    And the response body contains:
      """
      { "data": { "id": "notes", "attributes": { "isEnabled": true } } }
      """

  @operation:getTenantProduct:404
  Scenario: An unknown product is not found
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/nonesuch"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getTenantProduct:404
  Scenario: An unknown tenant is not found
    When "olga" sends GET "/api/platform/v1/tenants/01900000-0001-7756-8e6b-6e6f776e0000/products/notes"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:getTenantProduct:401
  Scenario: Reading a product of a tenant needs an operator session
    When I send GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response status is 401
    And the response matches the documented schema

  @operation:getTenantProduct:403
  Scenario: Reading a product of a tenant needs the permission operator
    Given "otto" is signed in as an operator who does not hold the permission operator
    When "otto" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getTenantProduct:429
  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response status is 429
    And the response matches the documented schema
