Feature: Take roles from a service account
  Admins with `platform.manage_access` take roles from service accounts;
  permissions the account holds another way stay. Nobody takes a role
  that confers a permission they do not hold.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And the organization "acme" has the service account "robot"
    And "alice" gave the role "admin" to the service account "robot" in "acme"
    And "alice" gave the role "owner" to the service account "robot" in "acme"
    And I remember the admin role of "acme" as "adminRole"
    And I remember the owner role of "acme" as "ownerRole"

  @operation:deleteServiceAccountRoles:204
  @event:platform.role.unassigned
  Scenario: An owner takes the admin role from a service account
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.unassigned"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.role.unassigned" whose "/data/subjectId" is "{robot.id}"
    And the organization "acme" lists no relationship "role:{adminRole}#assignee@service_account:{robot.id}"

  @operation:deleteServiceAccountRoles:204
  Scenario: Taking owner from a service account leaves the users' owners
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists no relationship "tenant:{acme.id}#owner@service_account:{robot.id}"

  @operation:deleteServiceAccountRoles:403
  Scenario: Only owners take the owner role
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "carol" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:deleteServiceAccountRoles:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "bob" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:deleteServiceAccountRoles:401
  Scenario: Without a credential nothing is taken
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When I send DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 401

  @operation:deleteServiceAccountRoles:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 429
