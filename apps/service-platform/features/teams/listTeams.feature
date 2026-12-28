Feature: List teams
  Every member of the organization sees its teams (`platform.view_directory`),
  filtered, sorted and paged.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "backend" inside "platform" in "acme"

  @operation:listTeams:200
  Scenario: A member lists the teams
    When "bob" sends GET "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{platform.id}, {backend.id}" in this order
    And the response value "/data/1/relationships/parent/data/id" is "{platform.id}"
    And the response matches the documented schema

  @operation:listTeams:200
  Scenario: Teams are filtered by parent and sorted by name
    When "bob" sends GET "/api/platform/v1/organization/teams?filter[parent]=null" to tenant "acme"
    Then the response lists the resources "{platform.id}" in this order
    When "bob" sends GET "/api/platform/v1/organization/teams?filter[parent]={platform.id}" to tenant "acme"
    Then the response lists the resources "{backend.id}" in this order
    When "bob" sends GET "/api/platform/v1/organization/teams?sort=-name&include=members" to tenant "acme"
    Then the response lists the resources "{platform.id}, {backend.id}" in this order
    When "bob" sends GET "/api/platform/v1/organization/teams?filter[search]=back&fields[teams]=name" to tenant "acme"
    Then the response lists the resources "{backend.id}" in this order
    And the response has no value "/data/0/attributes/createdAt"

  @operation:listTeams:200
  Scenario: Teams are paged
    When "bob" sends GET "/api/platform/v1/organization/teams?page[size]=1" to tenant "acme"
    Then the response lists the resources "{platform.id}" in this order
    And I remember the response value "/links/next" as "next"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "{backend.id}" in this order

  @operation:listTeams:200
  Scenario: The teams of all pages are counted when the request asks for it
    When "bob" sends GET "/api/platform/v1/organization/teams?page[size]=1&page[total]=true" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/page/total" is "2"
    And the response matches the documented schema

  @operation:listTeams:200
  Scenario: Each team counts its members, subteams, roles and permissions, inherited ones included
    Given "alice" created the role "Auditors" with the permissions "platform.view_access" in "acme"
    And "alice" gave the role "Auditors" to the team "platform" with its subteams in "acme"
    And "alice" gave the permission "platform.manage_teams" to the team "platform" in "acme"
    And "alice" added "bob" to the team "backend" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/counts/members" is "0"
    And the response value "/data/0/attributes/counts/subteams" is "1"
    And the response value "/data/0/attributes/counts/roles" is "1"
    And the response value "/data/0/attributes/counts/permissions" is "2"
    And the response value "/data/1/attributes/counts/members" is "1"
    And the response value "/data/1/attributes/counts/subteams" is "0"
    And the response value "/data/1/attributes/counts/roles" is "1"
    And the response value "/data/1/attributes/counts/permissions" is "1"
    And the response matches the documented schema

  @operation:listTeams:200
  Scenario: Without platform.view_access the roles and permissions of teams are not counted
    When "bob" sends GET "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response value "/data/0/attributes/counts/subteams" is "1"
    And the response has no value "/data/0/attributes/counts/roles"
    And the response has no value "/data/0/attributes/counts/permissions"

  @operation:listTeams:200
  Scenario: Teams are found by their name or by a direct member
    Given the organization "acme" has the member "zacharias"
    And "alice" added "zacharias" to the team "backend" in "acme"
    When "bob" sends GET "/api/platform/v1/organization/teams?filter[nameOrMember]=zachar" to tenant "acme"
    Then the response lists the resources "{backend.id}" in this order
    When "bob" sends GET "/api/platform/v1/organization/teams?filter[nameOrMember]=platf" to tenant "acme"
    Then the response lists the resources "{platform.id}" in this order

  @operation:listTeams:400
  Scenario: Only true and false ask for the total
    When "bob" sends GET "/api/platform/v1/organization/teams?page[total]=yes" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:listTeams:400
  Scenario: An unknown include is refused
    When "bob" sends GET "/api/platform/v1/organization/teams?include=owners" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listTeams:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 401
