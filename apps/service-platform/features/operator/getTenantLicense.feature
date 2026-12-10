Feature: Read a tenant's license
  `GET /tenants/{id}/licenses/{licenseId}` shows operators one license of
  a tenant, with its product on request.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the organization "acme" has a license for "notes"

  Scenario: An operator reads a license with its product
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}?include=product"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/attributes/source" is "operator"
    And the response value "/data/relationships/acquiredBy/data" is "null"
    And the response value "/included/0/id" is "notes"

  Scenario: A license of another tenant is not found
    Given an organization "globex" with the owner "gina"
    When "olga" sends GET "/api/platform/v1/tenants/{globex.id}/licenses/{notes.license}"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: Tenant origins do not serve operator operations
    When "alice" sends GET "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}" to tenant "acme"
    Then the response status is 404

  Scenario: Reading a tenant's license needs an operator session
    When I send GET "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 401
    And the response matches the documented schema

  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 429
    And the response matches the documented schema
