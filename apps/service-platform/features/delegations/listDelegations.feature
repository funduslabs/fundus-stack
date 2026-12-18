Feature: List the services that may act for you
  A user sees their own delegations that have not expired, oldest first,
  and no one else's.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "wiki" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "acme"

  @operation:listDelegations:200
  Scenario: A user lists their delegations
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And "alice" delegates to the service "notes" for "platform,wiki" in "acme"
    And "bob" delegates to the service "wiki" for "notes" in "acme"
    When "alice" sends GET "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/0/attributes/service" is "wiki"
    And the response value "/data/1/attributes/service" is "notes"
    And the response value "/data/1/id" is "{alice.delegation}"
    And the response lists 2 resources

  @operation:listDelegations:200
  Scenario: A revoked delegation is no longer listed
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And "alice" sends DELETE "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    When "alice" sends GET "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  @operation:listDelegations:400
  Scenario: A page size out of range is refused
    When "alice" sends GET "/api/platform/v1/auth/delegations?page[size]=0" to tenant "acme"
    Then the response status is 400

  @operation:listDelegations:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 401

  @operation:listDelegations:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/auth/delegations" to tenant "acme"
    Then the response status is 429
