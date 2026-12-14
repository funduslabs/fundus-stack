Feature: List the permissions given to a user
  Admins with `platform.view_access` see the permissions given to a user
  directly, not those it holds through roles or teams.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.manage_teams" to "bob" in "acme"

  Scenario: An owner lists the permissions of a user
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/id" is "platform.manage_teams"
    And the response matches the documented schema

  Scenario: A member without platform.view_access gets not found
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema

  Scenario: An unknown user is not found
    When "alice" sends GET "/api/platform/v1/organization/users/01900000-0000-7756-8e6b-6e6f776e0000/relationships/permissions" to tenant "acme"
    Then the response status is 404

  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
