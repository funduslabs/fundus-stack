Feature: Acquire a product
  Organizations acquire products themselves (ADR G-0012 §12): a license
  takes effect at once, as a trial when the plan has trial days, else
  active, and gives the organization's principals the product's
  permissions in SpiceDB. One license per organization and product.
  Acquiring needs `platform.manage_licenses`, held by owners.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the admin "carol"
    And the request header "Content-Type" is "application/vnd.api+json"

  Scenario: An owner acquires a product with a trial plan
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.trial_started"
    And the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "trial"
    And the response value "/data/attributes/plan" is "team"
    And the response value "/data/attributes/source" is "self_service"
    And the response value "/data/attributes/trialEndsAt" matches "^20"
    And the response value "/data/attributes/limits/seats" is "5"
    And the response value "/data/attributes/usage/seats" is "1"
    And the response value "/data/relationships/acquiredBy/data/id" is "{alice.id}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "license"
    And SpiceDB has the relationship "tenant:{acme.id}#licensed_notes@product:notes"
    And the webhook receiver receives a delivery of "license.trial_started" whose "/data/licenseId" is "{license}"
    And the delivery value "/data/productId" is "notes"

  Scenario: A plan without trial days starts active
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.activated"
    And the request body is:
      """
      { "data": { "type": "licenses", "attributes": { "plan": "enterprise" }, "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/trialEndsAt" is "null"
    And the response value "/data/attributes/limits/notebooks" is "1000"
    And the webhook receiver receives a delivery of "license.activated" whose "/data/plan" is "enterprise"

  Scenario: A second license of the same product is refused
    Given "alice" acquired "wiki" in "acme"
    And the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "wiki" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 409
    And the response is the error "license_exists"
    And the response matches the documented schema

  Scenario Outline: An unknown product or plan, or an operator's attribute, is unprocessable
    Given the request body is:
      """
      { "data": { "type": "licenses", "attributes": <attributes>, "relationships": { "product": { "data": { "type": "products", "id": "<product>" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "<pointer>"
    And the response matches the documented schema

    Examples:
      | product     | attributes                                 | pointer                         |
      | mcp-gateway | {}                                         | /data/relationships/product/data |
      | notes       | { "plan": "gold" }                         | /data/attributes/plan           |
      | notes       | { "endsAt": "2030-01-01T00:00:00Z" }       | /data/attributes/endsAt         |
      | notes       | { "limits": { "seats": 100 } }             | /data/attributes/limits         |

  Scenario: An admin without manage_licenses cannot acquire
    Given the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When "carol" sends POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: A document without product is a bad request
    Given the request body is:
      """
      { "data": { "type": "licenses" } }
      """
    When "alice" sends POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Without a session nothing is acquired
    Given the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When I send POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/licenses" to tenant "acme"
    Then the response status is 429
