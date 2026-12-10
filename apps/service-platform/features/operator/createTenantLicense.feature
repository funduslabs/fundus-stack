Feature: Give a tenant a license
  `POST /tenants/{id}/licenses` lets operators give a tenant a license
  (`source: operator`), for example free of charge, for a fixed term
  (`endsAt`), as a trial until `trialEndsAt` or with other `limits`. Access
  starts at once.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"

  Scenario: An operator gives a license for a fixed term with more seats
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.activated"
    And the request body is:
      """
      {
        "data": {
          "type": "licenses",
          "attributes": { "plan": "enterprise", "endsAt": "2099-01-01T00:00:00Z", "limits": { "seats": 50 } },
          "relationships": { "product": { "data": { "type": "products", "id": "notes" } } }
        }
      }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 201
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response body contains:
      """
      {
        "data": {
          "type": "licenses",
          "attributes": {
            "plan": "enterprise",
            "status": "active",
            "source": "operator",
            "endsAt": "2099-01-01T00:00:00.000Z",
            "limits": { "seats": 50 },
            "usage": { "seats": 1 }
          },
          "relationships": {
            "organization": { "data": { "type": "tenants", "id": "{acme.id}" } },
            "product": { "data": { "type": "products", "id": "notes" } },
            "acquiredBy": { "data": null }
          }
        }
      }
      """
    And the webhook receiver receives a delivery of "license.activated" whose "/data/plan" is "enterprise"
    And SpiceDB has the relationship "tenant:{acme.id}#licensed_notes@product:notes"

  Scenario: An operator gives a trial until a date
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.trial_started"
    And the request body is:
      """
      {
        "data": {
          "type": "licenses",
          "attributes": { "trialEndsAt": "2099-01-01T00:00:00Z" },
          "relationships": { "product": { "data": { "type": "products", "id": "wiki" } } }
        }
      }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 201
    And the response value "/data/attributes/status" is "trial"
    And the response value "/data/attributes/plan" is "standard"
    And the response value "/data/attributes/trialEndsAt" is "2099-01-01T00:00:00.000Z"
    And the webhook receiver receives a delivery of "license.trial_started" whose "/data/productId" is "wiki"

  Scenario: A tenant with a license of the product is a conflict
    Given the organization "acme" has a license for "notes"
    And the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 409
    And the response is the error "license_exists"
    And the response matches the documented schema

  Scenario Outline: An unknown product or plan, or a past date, is unprocessable
    Given the request body is:
      """
      { "data": { "type": "licenses", "attributes": <attributes>, "relationships": { "product": { "data": { "type": "products", "id": "<product>" } } } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "<pointer>"
    And the response matches the documented schema

    Examples:
      | product | attributes                                 | pointer                            |
      | nothing | {}                                         | /data/relationships/product/data   |
      | notes   | { "plan": "gold" }                         | /data/attributes/plan              |
      | notes   | { "endsAt": "2000-01-01T00:00:00Z" }       | /data/attributes/endsAt            |
      | notes   | { "trialEndsAt": "2000-01-01T00:00:00Z" }  | /data/attributes/trialEndsAt       |

  Scenario: A document without the product is a bad request
    Given the request body is:
      """
      { "data": { "type": "licenses", "attributes": { "plan": "team" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: An unknown tenant is not found
    Given the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/ten_unknown/licenses"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: Tenant origins do not serve operator operations
    Given the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/tenants/{acme.id}/licenses" to tenant "acme"
    Then the response status is 404

  Scenario: Giving a license needs an operator session
    Given the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When I send POST "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 401
    And the response matches the documented schema

  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "licenses", "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    Then the response status is 429
    And the response matches the documented schema
