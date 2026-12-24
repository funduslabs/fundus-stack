Feature: List tenants
  `GET /tenants` lists the tenants of the installation for operators, with
  filters, sorting and cursor pagination (oldest first by default).

  Background:
    Given "olga" is signed in as an operator
    And a tenant "acme"
    And a tenant "globex"
    And a tenant "initech"

  @operation:listTenants:200
  Scenario: An operator filters tenants by slug
    When "olga" sends GET "/api/platform/v1/tenants?filter[slug]={globex.slug}"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/0/id" is "{globex.id}"
    And the response value "/data/0/attributes/name" is "globex"
    And the response value "/links/next" is "null"

  @operation:listTenants:200
  Scenario: Pages follow each other with cursors
    When "olga" sends GET "/api/platform/v1/tenants?filter[search]={scenario}&page[size]=2"
    Then the response status is 200
    And the response value "/data/0/id" is "{acme.id}"
    And the response value "/data/1/id" is "{globex.id}"
    And the response value "/links/prev" is "null"
    And I remember the response value "/links/next" as "next"
    When "olga" sends GET "{next}"
    Then the response status is 200
    And the response value "/data/0/id" is "{initech.id}"
    And the response value "/links/next" is "null"
    And I remember the response value "/links/prev" as "prev"
    When "olga" sends GET "{prev}"
    Then the response value "/data/0/id" is "{acme.id}"
    And the response value "/data/1/id" is "{globex.id}"

  @operation:listTenants:200
  Scenario: Tenants sort by name, descending
    When "olga" sends GET "/api/platform/v1/tenants?filter[search]={scenario}&sort=-name&fields[tenants]=name"
    Then the response status is 200
    And the response body contains:
      """
      { "data": [{ "id": "{initech.id}", "attributes": { "name": "initech" } }, { "id": "{globex.id}" }, { "id": "{acme.id}" }] }
      """

  @operation:listTenants:200
  Scenario: A status filter without matches is an empty page
    When "olga" sends GET "/api/platform/v1/tenants?filter[search]={scenario}&filter[status]=suspended"
    Then the response status is 200
    And the response body contains:
      """
      { "data": [] }
      """

  @operation:listTenants:200
  Scenario: An operator lists only demos, or only the other tenants
    Given a demo "beta" that ends at "2099-01-15T10:00:00.000Z"
    When "olga" sends GET "/api/platform/v1/tenants?filter[search]={scenario}&filter[isDemo]=true"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/0/id" is "{beta.id}"
    And the response value "/data/0/attributes/expiresAt" is "2099-01-15T10:00:00.000Z"
    And the response has no value "/data/1"
    When "olga" sends GET "/api/platform/v1/tenants?filter[search]={scenario}&filter[isDemo]=false"
    Then the response value "/data/0/id" is "{acme.id}"
    And the response value "/data/1/id" is "{globex.id}"
    And the response value "/data/2/id" is "{initech.id}"
    And the response has no value "/data/3"

  @operation:listTenants:400
  Scenario: An undeclared sort field is rejected
    When "olga" sends GET "/api/platform/v1/tenants?sort=slug"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source parameter is "sort"
    And the response matches the documented schema

  @operation:listTenants:401
  Scenario: Listing tenants needs an operator session
    When I send GET "/api/platform/v1/tenants"
    Then the response status is 401
    And the response matches the documented schema

  @operation:listTenants:429
  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    When "olga" sends GET "/api/platform/v1/tenants"
    Then the response status is 429
    And the response matches the documented schema
