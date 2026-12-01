Feature: Read a tenant
  `GET /tenants/{id}` shows one tenant to operators.

  Background:
    Given "olga" is signed in as an operator
    And a tenant "acme"

  Scenario: An operator reads a tenant
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/attributes/slug" is "{acme.slug}"
    And the response value "/data/attributes/host" is "{acme.slug}.platform.test"

  Scenario: Sparse fieldsets keep only the requested attributes
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}?fields[tenants]=name"
    Then the response status is 200
    And the response body contains:
      """
      { "data": { "attributes": { "name": "acme" } } }
      """

  Scenario: An unknown tenant is not found
    When "olga" sends GET "/api/platform/v1/tenants/ten_unknown"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: Reading a tenant needs an operator session
    When I send GET "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 401
    And the response matches the documented schema

  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 429
    And the response matches the documented schema
