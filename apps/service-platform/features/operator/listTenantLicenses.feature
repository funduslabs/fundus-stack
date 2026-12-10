Feature: List a tenant's licenses
  `GET /tenants/{id}/licenses` shows operators a tenant's licenses, filtered
  by product, status and source, sorted by creation and paged, with their
  products on request. An unknown tenant has none.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the organization "acme" has a trial license for "notes"
    And the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "wiki" } } } } }
      """
    And "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    And I remember the response value "/data/id" as "wiki.license"

  Scenario: An operator lists a tenant's licenses, oldest first
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 200
    And the response matches the documented schema
    And the response lists the resources "{notes.license},{wiki.license}" in this order
    And the response value "/data/0/relationships/organization/data/type" is "tenants"
    And the response value "/data/0/links/self" is "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"

  Scenario Outline: Filters narrow the list
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses?<filter>"
    Then the response status is 200
    And the response lists the resources "<licenses>" in this order

    Examples:
      | filter                  | licenses         |
      | filter[product]=wiki    | {wiki.license}   |
      | filter[status]=trial    | {notes.license}  |
      | filter[source]=operator | {notes.license},{wiki.license} |

  Scenario: Newest first with one per page, and the products included
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses?sort=-createdAt&page[size]=1&include=product&fields[licenses]=plan"
    Then the response status is 200
    And the response matches the documented schema
    And the response lists the resources "{wiki.license}" in this order
    And the response value "/included/0/id" is "wiki"
    And the response value "/data/0/attributes/plan" is "standard"
    And the response has no value "/data/0/attributes/status"
    And the response has the value "/links/next"

  Scenario: An unknown tenant has no licenses
    When "olga" sends GET "/api/platform/v1/tenants/ten_unknown/licenses"
    Then the response status is 200
    And the response lists 0 resources

  Scenario: An unknown relationship to include is a bad request
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses?include=acquiredBy"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Tenant origins do not serve operator operations
    When "alice" sends GET "/api/platform/v1/tenants/{acme.id}/licenses" to tenant "acme"
    Then the response status is 404

  Scenario: Listing a tenant's licenses needs an operator session
    When I send GET "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 401
    And the response matches the documented schema

  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 429
    And the response matches the documented schema
