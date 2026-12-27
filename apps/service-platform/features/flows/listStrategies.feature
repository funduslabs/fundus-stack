Feature: Strategies of permission-filtered lists
  A list of users, teams or service accounts reads the ids the principal
  may see with SpiceDB `LookupResources` when there are at most
  `lists.lookupLimit` of them. When there are more, it reads the tenant's
  rows in chunks along the same keyset cursor and checks each chunk in
  bulk. A replica on the same stores with a lower limit uses the second
  strategy for the same requests, and both give the same pages.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the users "uma, ulf, ute" in "acme"
    And "alice" created the team "team-a" in "acme"
    And "alice" created the team "team-b" in "acme"
    And "alice" created the team "team-c" in "acme"
    And the organization "acme" has the service account "robot-a"
    And the organization "acme" has the service account "robot-b"
    And the organization "acme" has the service account "robot-c"
    And "alice" created the secret folder "/payments/db" in "acme"
    And "alice" stored the secret "ONE" with the value "test-value" in the folder "/payments" of "acme"
    And "alice" stored the secret "TWO" with the value "test-value" in the folder "/payments/db" of "acme"
    And "alice" stored the secret "THREE" with the value "test-value" in the folder "/payments/db" of "acme"

  @replica
  Scenario: A principal who sees more resources than the limit gets the same pages from both strategies
    When "alice" reads every page of "/api/platform/v1/organization/users?page[size]=2" in tenant "acme" as "lookupUsers" once they list 5 resources
    And "alice" reads every page of "/api/platform/v1/organization/users?sort=-email&page[size]=2" in tenant "acme" as "lookupUsersByEmail" once they list 5 resources
    And "alice" reads every page of "/api/platform/v1/organization/teams?sort=name&page[size]=2" in tenant "acme" as "lookupTeams" once they list 3 resources
    And "alice" reads every page of "/api/platform/v1/organization/service-accounts?filter[search]=robot&page[size]=2" in tenant "acme" as "lookupServiceAccounts" once they list 3 resources
    And "alice" reads every page of "/api/platform/v1/secret-folders?page[size]=2" in tenant "acme" as "lookupFolders" once they list 3 resources
    And "alice" reads every page of "/api/platform/v1/secrets?sort=-createdAt&page[size]=2" in tenant "acme" as "lookupSecrets" once they list 3 resources
    And the service runs with the list lookup limit 2
    And "alice" reads every page of "/api/platform/v1/organization/users?page[size]=2" in tenant "acme" as "bulkUsers"
    And "alice" reads every page of "/api/platform/v1/organization/users?sort=-email&page[size]=2" in tenant "acme" as "bulkUsersByEmail"
    And "alice" reads every page of "/api/platform/v1/organization/teams?sort=name&page[size]=2" in tenant "acme" as "bulkTeams"
    And "alice" reads every page of "/api/platform/v1/organization/service-accounts?filter[search]=robot&page[size]=2" in tenant "acme" as "bulkServiceAccounts"
    And "alice" reads every page of "/api/platform/v1/secret-folders?page[size]=2" in tenant "acme" as "bulkFolders"
    And "alice" reads every page of "/api/platform/v1/secrets?sort=-createdAt&page[size]=2" in tenant "acme" as "bulkSecrets"
    And "alice" sends GET "/api/platform/v1/organization/users?page[size]=2&page[total]=true" to tenant "acme"
    Then the response value "/meta/page/total" is "5"
    And the pages "lookupUsers" list 5 resources on 3 pages
    And the pages "bulkUsers" are the pages "lookupUsers"
    And the pages "bulkUsersByEmail" are the pages "lookupUsersByEmail"
    And the pages "bulkTeams" are the pages "lookupTeams"
    And the pages "bulkServiceAccounts" are the pages "lookupServiceAccounts"
    And the pages "bulkFolders" are the pages "lookupFolders"
    And the pages "bulkSecrets" are the pages "lookupSecrets"

  @replica
  Scenario: The bulk check leaves out the rows a principal may not see
    Given I remember the member role of "acme" as "memberRole"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{memberRole}", "relationships": { "permissions": { "data": [] } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/roles/{memberRole}" to tenant "acme"
    And the response status is 200
    When "bob" reads every page of "/api/platform/v1/organization/users?page[size]=2" in tenant "acme" as "lookupUsers" once they list 1 resource
    And "bob" reads every page of "/api/platform/v1/organization/teams?page[size]=2" in tenant "acme" as "lookupTeams" once they list 0 resources
    And the service runs with the list lookup limit 0
    And "bob" reads every page of "/api/platform/v1/organization/users?page[size]=2" in tenant "acme" as "bulkUsers"
    And "bob" reads every page of "/api/platform/v1/organization/teams?page[size]=2" in tenant "acme" as "bulkTeams"
    And "bob" sends GET "/api/platform/v1/organization/users?page[size]=2&page[total]=true" to tenant "acme"
    Then the response value "/meta/page/total" is "1"
    And the pages "lookupUsers" list 1 resource on 1 page
    And the pages "bulkUsers" are the pages "lookupUsers"
    And the pages "bulkTeams" are the pages "lookupTeams"
