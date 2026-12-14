Feature: List the roles of a team
  Admins with `platform.view_access` see the roles given to a team, each
  with `meta.includeSubteams`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" gave the role "admin" to the team "platform" with its subteams in "acme"
    And I remember the admin role of "acme" as "adminRole"

  Scenario: An owner lists the roles of a team
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/id" is "{adminRole}"
    And the response value "/data/0/meta/includeSubteams" is "true"
    And the response matches the documented schema

  Scenario: A member without platform.view_access gets not found
    When "bob" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema

  Scenario: An unknown team is not found
    When "alice" sends GET "/api/platform/v1/organization/teams/01900000-0003-7756-8e6b-6e6f776e0000/relationships/roles" to tenant "acme"
    Then the response status is 404

  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 429
