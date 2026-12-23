Feature: Delete a role
  Admins with `platform.manage_access` delete custom roles with the
  current `ETag`. Every assignment goes with the role (`platform.role.unassigned`
  for each), so its assignees lose what only the role gave them. Built-in
  roles stay.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And "alice" created the role "Auditors" with the permissions "platform.view_access" in "acme"
    And "alice" gave the role "Auditors" to "bob" in "acme"
    And "alice" sends GET "/api/platform/v1/organization/roles/{Auditors.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @smoke @operation:deleteRole:204
  @event:platform.role.deleted
  Scenario: An owner deletes a role and its assignments
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.unassigned,platform.role.deleted"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/roles/{Auditors.id}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.role.unassigned"
    And the delivery value "/data/subjectId" is "{bob.id}"
    And the webhook receiver receives a delivery of "platform.role.deleted"
    And the delivery value "/data/roleId" is "{Auditors.id}"
    When "bob" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403
    When "alice" sends GET "/api/platform/v1/organization/roles/{Auditors.id}" to tenant "acme"
    Then the response status is 404

  @operation:deleteRole:403
  Scenario: A role with a permission the caller does not hold cannot be deleted
    Given the product "notes" is enabled for the organization "acme"
    And "alice" created the role "Buyers" with the permissions "notes.use" in "acme"
    And the request header "If-Match" is "*"
    When "carol" sends DELETE "/api/platform/v1/organization/roles/{Buyers.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:deleteRole:409
  Scenario: Built-in roles cannot be deleted
    Given I remember the admin role of "acme" as "adminRole"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/roles/{adminRole}" to tenant "acme"
    Then the response status is 409
    And the response is the error "built_in_role"
    And the response matches the documented schema

  @operation:deleteRole:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/organization/roles/{Auditors.id}" to tenant "acme"
    Then the response status is 412
    And the response matches the documented schema

  @operation:deleteRole:428
  Scenario: A delete needs If-Match
    When "alice" sends DELETE "/api/platform/v1/organization/roles/{Auditors.id}" to tenant "acme"
    Then the response status is 428
    And the response matches the documented schema

  @operation:deleteRole:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/organization/roles/{Auditors.id}" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:deleteRole:401
  Scenario: Without a session no role is deleted
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/organization/roles/{Auditors.id}" to tenant "acme"
    Then the response status is 401

  @operation:deleteRole:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/roles/{Auditors.id}" to tenant "acme"
    Then the response status is 429
