Feature: Get a product license
  Members read a license of the organization; a product reads the
  license of its own product. Any other license is 404.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has a trial license for "notes"
    And the organization "acme" has a license for "wiki"

  Scenario: A member reads a license with its product
    When "bob" sends GET "/api/platform/v1/organization/licenses/{notes.license}?include=product" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "trial"
    And the response value "/data/relationships/product/data/id" is "notes"
    And the response value "/data/relationships/organization/data/id" is "{acme.id}"
    And the response value "/included/0/attributes/name" is "Notes"
    And the response has the header "ETag"
    And the response matches the documented schema

  Scenario: Seats count the users who hold the product's use permission
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    When "bob" sends GET "/api/platform/v1/organization/licenses/{notes.license}?fields[licenses]=usage" to tenant "acme"
    Then the response value "/data/attributes/usage/seats" is "2"

  Scenario: A product reads its own license, not another product's
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 200
    When "notes" sends GET "/api/platform/v1/organization/licenses/{wiki.license}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: An unknown license is not found
    When "bob" sends GET "/api/platform/v1/organization/licenses/lic_unknown" to tenant "acme"
    Then the response status is 404

  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 429
