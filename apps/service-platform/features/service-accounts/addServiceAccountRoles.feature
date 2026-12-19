Feature: Give roles to a service account
  Admins with `platform.manage_access` give roles to service accounts,
  additively. Nobody gives a role that confers a permission they do not
  hold, only owners give `owner`, and `member` is for users only. The
  account holds the role's permissions at once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And the organization "acme" has the service account "robot"
    And I remember the admin role of "acme" as "adminRole"
    And I remember the owner role of "acme" as "ownerRole"

  @operation:addServiceAccountRoles:204
  Scenario: An owner gives a service account the admin role
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.assigned"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.role.assigned" whose "/data/subjectId" is "{robot.id}"
    And the delivery value "/data/subjectType" is "service_account"
    And the organization "acme" lists the relationship "role:{adminRole}#assignee@service_account:{robot.id}"
    When "robot" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 200
    And the response lists 3 resources

  @operation:addServiceAccountRoles:403
  Scenario: Only owners give the owner role
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:addServiceAccountRoles:409
  Scenario: The member role is for users only
    Given I remember the member role of "acme" as "memberRole"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{memberRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 409
    And the response is the error "built_in_role"
    And the response matches the documented schema

  @operation:addServiceAccountRoles:422
  Scenario: An unknown role is refused
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "01900000-0002-7756-8e6b-6e6f776e0000" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/0"
    And the response matches the documented schema

  @operation:addServiceAccountRoles:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "bob" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:addServiceAccountRoles:404
  Scenario: An unknown service account is not found
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/01900000-0004-7756-8e6b-6e6f776e0000/relationships/roles" to tenant "acme"
    Then the response status is 404

  @operation:addServiceAccountRoles:401
  Scenario: Without a credential nothing is given
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When I send POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 401

  @operation:addServiceAccountRoles:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to tenant "acme"
    Then the response status is 429
