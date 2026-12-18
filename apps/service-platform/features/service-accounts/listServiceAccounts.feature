Feature: List service accounts
  Whoever holds `platform.view_directory` (every member) lists the
  organization's service accounts, filtered by status, owner and text, and
  sorted. A service account without that permission sees only itself.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot"
    And the organization "acme" has the service account "deployer"

  @operation:listServiceAccounts:200
  Scenario: A member lists the service accounts
    When "bob" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{robot.id},{deployer.id}" in this order
    And the response value "/data/0/attributes/status" is "active"
    And the response value "/data/0/relationships/owner/data/id" is "{alice.id}"
    And the response matches the documented schema

  @operation:listServiceAccounts:200
  Scenario: The owners are included on request
    When "alice" sends GET "/api/platform/v1/organization/service-accounts?include=owner" to tenant "acme"
    Then the response status is 200
    And the response value "/included/0/id" is "{alice.id}"
    And the response matches the documented schema

  @operation:listServiceAccounts:200
  Scenario: Service accounts are filtered and sorted
    When "alice" sends GET "/api/platform/v1/organization/service-accounts?filter[search]=deploy" to tenant "acme"
    Then the response lists the resources "{deployer.id}" in this order
    When "alice" sends GET "/api/platform/v1/organization/service-accounts?filter[owner]={bob.id}" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/service-accounts?filter[status]=suspended" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/service-accounts?filter[status]=active&sort=-name&page[size]=1" to tenant "acme"
    Then the response lists the resources "{robot.id}" in this order
    And the response has the value "/links/next"

  @operation:listServiceAccounts:200
  Scenario: A service account without the permission sees only itself
    When "robot" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{robot.id}" in this order

  @operation:listServiceAccounts:400
  Scenario: A sort field the operation does not declare is rejected
    When "alice" sends GET "/api/platform/v1/organization/service-accounts?sort=status" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source parameter is "sort"
    And the response matches the documented schema

  @operation:listServiceAccounts:400
  Scenario: Only the owner can be included in a list
    When "alice" sends GET "/api/platform/v1/organization/service-accounts?include=roles" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "include"

  @operation:listServiceAccounts:401
  Scenario: Without a credential nothing is listed
    When I send GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listServiceAccounts:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 429
