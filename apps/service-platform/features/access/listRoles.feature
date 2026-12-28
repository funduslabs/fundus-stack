Feature: List roles
  Admins with `platform.view_access` see the roles of their organization:
  the built-in `owner`, `admin` and `member`, made with the organization,
  and custom ones, each with its permissions. Others get an empty list.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:listRoles:200
  Scenario: An owner lists the built-in roles of a new organization
    When "alice" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 200
    And the response lists 3 resources
    And the response value "/data/0/attributes/builtIn" is "owner"
    And the response value "/data/1/attributes/builtIn" is "admin"
    And the response value "/data/2/attributes/builtIn" is "member"
    And the response value "/data/2/relationships/permissions/data/0/id" is "platform.view_directory"
    And the response matches the documented schema

  @operation:listRoles:200
  Scenario: Roles are filtered, searched and sorted
    Given "alice" created the role "Auditors" with the permissions "platform.view_access" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/roles?filter[builtIn]=none" to tenant "acme"
    Then the response lists 1 resource
    And the response lists the resource "{Auditors.id}"
    When "alice" sends GET "/api/platform/v1/organization/roles?filter[builtIn]=owner,member" to tenant "acme"
    Then the response lists 2 resources
    When "alice" sends GET "/api/platform/v1/organization/roles?filter[permission]=notes.use" to tenant "acme"
    Then the response lists 1 resource
    And the response value "/data/0/attributes/builtIn" is "owner"
    When "alice" sends GET "/api/platform/v1/organization/roles?filter[permission]=platform.unknown" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/roles?filter[search]=audit" to tenant "acme"
    Then the response lists the resources "{Auditors.id}" in this order
    When "alice" sends GET "/api/platform/v1/organization/roles?sort=-name&page[size]=2" to tenant "acme"
    Then the response lists 2 resources
    And the response value "/data/0/attributes/name" is "Owner"
    And the response value "/data/1/attributes/name" is "Member"
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists 2 resources
    And the response value "/data/0/attributes/name" is "Auditors"

  @operation:listRoles:200
  Scenario: The permissions of the roles are included on request
    When "alice" sends GET "/api/platform/v1/organization/roles?filter[builtIn]=member&include=permissions&fields[roles]=name" to tenant "acme"
    Then the response status is 200
    And the response value "/included/0/type" is "permissions"
    And the response value "/included/0/id" is "platform.view_directory"
    And the response has no value "/data/0/attributes/builtIn"
    And the response matches the documented schema

  @operation:listRoles:200
  Scenario: Each role counts who holds it directly
    Given "alice" created the role "Auditors" with the permissions "platform.view_access" in "acme"
    And "alice" created the team "platform" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"
    And "alice" gave the role "Auditors" to the team "platform" in "acme"
    And "alice" gave the role "Auditors" to "alice" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response value "/data/0/attributes/assigneeCounts/users" is "1"
    And the response has no value "/data/2/attributes/assigneeCounts"
    And the response value "/data/3/attributes/assigneeCounts/users" is "1"
    And the response value "/data/3/attributes/assigneeCounts/teams" is "1"
    And the response value "/data/3/attributes/assigneeCounts/serviceAccounts" is "0"
    And the response matches the documented schema

  @operation:listRoles:403
  Scenario: A member without platform.view_access is refused
    When "bob" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listRoles:400
  Scenario: An undeclared sort field is rejected
    When "alice" sends GET "/api/platform/v1/organization/roles?sort=description" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source parameter is "sort"
    And the response matches the documented schema

  @operation:listRoles:401
  Scenario: Without a session no roles are listed
    When I send GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 401
