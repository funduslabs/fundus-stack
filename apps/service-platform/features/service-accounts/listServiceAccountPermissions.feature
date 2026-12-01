Feature: List the permissions of a service account
  Admins with `platform.view_access` see the permissions given to a
  service account directly.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"

  Scenario: An owner lists the permissions of a service account
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/id" is "platform.view_directory"
    And the response matches the documented schema

  Scenario: A member without platform.view_access gets not found
    When "bob" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema

  Scenario: Without a credential nothing is listed
    When I send GET "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
