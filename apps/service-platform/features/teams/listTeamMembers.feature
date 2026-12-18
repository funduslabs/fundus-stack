Feature: List team members (linkage)
  Every member of the organization sees who is in a team, as resource
  identifiers, paged.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{alice.id}" }, { "type": "users", "id": "{bob.id}" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"

  @operation:listTeamMembers:200
  Scenario: A member lists the members of a team
    When "bob" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    And the response lists the resource "{alice.id}"
    And the response lists the resource "{bob.id}"
    And the response matches the documented schema

  @operation:listTeamMembers:200
  Scenario: Members are paged
    When "bob" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members?page[size]=1" to tenant "acme"
    Then the response lists 1 resource
    And I remember the response value "/links/next" as "next"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists 1 resource
    And I remember the response value "/data/0/id" as "second"
    And I remember the response value "/links/prev" as "prev"
    When "bob" sends GET "{prev}" to tenant "acme"
    Then the response lists 1 resource
    And the response does not list the resource "{second}"

  @operation:listTeamMembers:404
  Scenario: The members of an unknown team are not found
    When "bob" sends GET "/api/platform/v1/organization/teams/01900000-0003-7756-8e6b-6e6f{scenario}/relationships/members" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listTeamMembers:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 401

  @operation:listTeamMembers:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 429
