Feature: Get a team
  Every member of the organization reads its teams.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"

  @operation:getTeam:200
  Scenario: A member reads a team
    When "bob" sends GET "/api/platform/v1/organization/teams/{platform.id}?include=members" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "platform"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getTeam:404
  Scenario: An unknown team is not found
    When "bob" sends GET "/api/platform/v1/organization/teams/01900000-0003-7756-8e6b-6e6f{scenario}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getTeam:401
  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 401

  @operation:getTeam:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 429
