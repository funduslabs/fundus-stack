Feature: Get a product
  The owner and the admins read any product of the installation by its slug
  and see whether it is enabled; everybody else reads only a product they
  may use. An unknown product, one the caller may not see and one that is not
  enabled for a member are all 404 with the same answer.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:getProduct:200
  Scenario: A member reads a product they may use
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    When "bob" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "notes"
    And the response value "/data/attributes/description" is "Shared notebooks."
    And the response value "/data/attributes/isEnabled" is "true"
    And the response has no value "/data/attributes/manifestUrl"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getProduct:200
  Scenario: The owner reads a product that is not enabled
    When "alice" sends GET "/api/platform/v1/organization/products/wiki?fields[products]=name,isEnabled" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "false"
    And the response has no value "/data/attributes/status"

  @operation:getProduct:404
  Scenario: A member does not see a product that is not enabled, as for an unknown one
    When "bob" sends GET "/api/platform/v1/organization/products/wiki" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:getProduct:404
  Scenario: An unknown product is not found
    When "bob" sends GET "/api/platform/v1/organization/products/mcp-gateway" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getProduct:401
  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 401

  @operation:getProduct:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 429
