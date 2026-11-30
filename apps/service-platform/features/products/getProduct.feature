Feature: Get a product
  Members read a product offered to the organization by its slug, with the
  organization's license on request. An unknown product is 404.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: A member reads a product and its license
    Given "alice" acquired "notes" in "acme"
    When "bob" sends GET "/api/platform/v1/organization/products/notes?include=license" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "notes"
    And the response value "/data/attributes/description" is "Shared notebooks."
    And the response value "/data/attributes/manifestUrl" matches "/notes/fundus-manifest.json$"
    And the response value "/data/relationships/license/data/id" is "{notes.license}"
    And the response value "/included/0/attributes/status" is "trial"
    And the response has the header "ETag"
    And the response matches the documented schema

  Scenario: A product without license links none
    When "bob" sends GET "/api/platform/v1/organization/products/wiki?fields[products]=name,plans" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/plans/0/id" is "standard"
    And the response has no value "/data/attributes/status"

  Scenario: An unknown product is not found
    When "bob" sends GET "/api/platform/v1/organization/products/mcp-gateway" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 429
