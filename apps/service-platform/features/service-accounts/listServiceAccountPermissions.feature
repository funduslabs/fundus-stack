Feature: List the permissions of a service account
  Admins with `platform.view_access` see the permissions given to a
  service account directly.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"

  @operation:listServiceAccountPermissions:200
  Scenario: An owner lists the permissions of a service account
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/id" is "platform.view_directory"
    And the response matches the documented schema

  @operation:listServiceAccountPermissions:200
  Scenario: Permissions are paged
    Given the organization "acme" has the service account "auditor" with the permissions "platform.view_directory,platform.view_access"
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{auditor.id}/relationships/permissions?page[size]=1" to tenant "acme"
    Then the response lists 1 resource
    And I remember the response value "/data/0/id" as "first"
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists 1 resource
    And the response does not list the resource "{first}"
    And the response value "/links/next" is "null"
    And I remember the response value "/links/prev" as "prev"
    When "alice" sends GET "{prev}" to tenant "acme"
    Then the response lists the resource "{first}"
    And the response matches the documented schema

  @operation:listServiceAccountPermissions:403
  Scenario: A member without platform.view_access gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:listServiceAccountPermissions:401
  Scenario: Without a credential nothing is listed
    When I send GET "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  @operation:listServiceAccountPermissions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
