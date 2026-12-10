Feature: List the organization's licenses
  Members see the organization's licenses, read-only: operators give and
  change them (`/tenants/{id}/licenses`). A product reads those of its
  own product with its credential (`filter[product]=<slug>`), to learn
  plan, limits and usage, since the JWT carries no entitlements.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has a trial license for "notes"
    And the organization "acme" has a license for "wiki"

  Scenario: A member lists the licenses, oldest first, with their products
    When "bob" sends GET "/api/platform/v1/organization/licenses?include=product,acquiredBy" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{notes.license},{wiki.license}" in this order
    And the response value "/data/1/attributes/status" is "active"
    And the response value "/included/0/id" is "notes"
    And the response matches the documented schema

  Scenario: The licenses are filtered by product and status, sorted and paged
    When "bob" sends GET "/api/platform/v1/organization/licenses?filter[product]=wiki" to tenant "acme"
    Then the response lists the resources "{wiki.license}" in this order
    When "bob" sends GET "/api/platform/v1/organization/licenses?filter[status]=trial,expired" to tenant "acme"
    Then the response lists the resources "{notes.license}" in this order
    When "bob" sends GET "/api/platform/v1/organization/licenses?sort=-createdAt&page[size]=1&fields[licenses]=plan" to tenant "acme"
    Then the response lists the resources "{wiki.license}" in this order
    And the response has no value "/data/0/attributes/status"
    And I remember the response value "/links/next" as "next"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "{notes.license}" in this order

  Scenario: A product reads only the licenses of its own product
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{notes.license}" in this order
    And the response value "/data/0/attributes/plan" is "team"
    And the response value "/data/0/attributes/limits/seats" is "5"

  Scenario: An organization cannot acquire, change or cancel a license itself
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "offline" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 405
    And the response header "Allow" is "GET"
    And the response is the error "method_not_allowed"
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "cancelled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 405
    And the response header "Allow" is "GET"
    And the response is the error "method_not_allowed"
    When "alice" sends GET "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response lists the resources "{notes.license},{wiki.license}" in this order
    And the response value "/data/0/attributes/status" is "trial"

  Scenario: Only declared relationships can be included
    When "bob" sends GET "/api/platform/v1/organization/licenses?include=organization" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "include"
    And the response matches the documented schema

  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 429
