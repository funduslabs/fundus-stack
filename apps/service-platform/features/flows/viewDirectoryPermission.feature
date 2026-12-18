Feature: Seeing the organization needs platform.view_directory
  The organization, its products, the permission catalogue and the
  certificate of its authority are visible to
  everybody who holds `platform.view_directory`, which the built-in role
  `member` holds. A member whose role lost it is refused with `403`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And "alice" created the team "platform" in "acme"
    And the organization "acme" has the service account "robot"
    And I remember the member role of "acme" as "memberRole"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{memberRole}", "relationships": { "permissions": { "data": [] } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/roles/{memberRole}" to tenant "acme"
    And the response status is 200

  @operation:getTeam:403 @operation:listTeamMembers:403
  @operation:getCertificateAuthority:403 @operation:getPermission:403 @operation:getProduct:403 @operation:listPermissions:403 @operation:listProducts:403
  Scenario Outline: A member without the permission is refused
    When "bob" sends GET "<path>" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

    Examples:
      | path                                              |
      | /api/platform/v1/organization                     |
      | /api/platform/v1/organization/certificate-authority |
      | /api/platform/v1/organization/products            |
      | /api/platform/v1/organization/products/notes       |
      | /api/platform/v1/organization/permissions         |
      | /api/platform/v1/organization/permissions/platform.manage_users |
      | /api/platform/v1/organization/users/{alice.id}             |
      | /api/platform/v1/organization/teams/{platform.id}          |
      | /api/platform/v1/organization/teams/{platform.id}/relationships/members |
      | /api/platform/v1/organization/service-accounts/{robot.id}  |
