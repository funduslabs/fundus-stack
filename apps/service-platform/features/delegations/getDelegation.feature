Feature: Get a service that may act for you
  A user reads one of their own delegations, with its `ETag`. Another
  user's delegation is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "wiki" is enabled for the organization "acme"
    And "alice" delegates to the service "wiki" for "platform" in "acme"

  @operation:getDelegation:200
  Scenario: A user reads a delegation
    When "alice" sends GET "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{alice.delegation}"
    And the response value "/data/attributes/service" is "wiki"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getDelegation:404
  Scenario: Another user's delegation is not found
    When "bob" sends GET "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getDelegation:404
  Scenario: A delegation of another organization is not found
    Given an organization "globex" with the owner "gina"
    And the product "wiki" is enabled for the organization "globex"
    And "gina" delegates to the service "wiki" for "platform" in "globex"
    When "alice" sends GET "/api/platform/v1/auth/delegations/{gina.delegation}" to tenant "acme"
    Then the resource of the other organization is not found

  @operation:getDelegation:401
  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    Then the response status is 401

  @operation:getDelegation:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    Then the response status is 429
