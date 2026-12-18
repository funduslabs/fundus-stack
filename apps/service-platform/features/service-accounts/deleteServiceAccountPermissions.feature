Feature: Take permissions from a service account
  Admins with `platform.manage_access` take permissions they hold from
  service accounts; the account loses them at once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And the product "notes" is enabled for the organization "acme"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory,notes.use"

  @operation:deleteServiceAccountPermissions:204
  Scenario: An owner takes a permission from a service account
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.permission.unassigned"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.permission.unassigned" whose "/data/subjectId" is "{robot.id}"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response lists 0 resources

  @operation:deleteServiceAccountPermissions:403
  Scenario: A permission the caller does not hold cannot be taken
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "carol" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:deleteServiceAccountPermissions:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "bob" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:deleteServiceAccountPermissions:401
  Scenario: Without a credential nothing is taken
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When I send DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  @operation:deleteServiceAccountPermissions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
