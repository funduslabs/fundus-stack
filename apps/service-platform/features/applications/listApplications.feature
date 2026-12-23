Feature: List the applications registered in the organization
  Admins with `platform.manage_applications` see every application that
  registered itself; anyone else gets an empty list.

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "Claude" is registered in "acme"
    And the application "Cursor" is registered in "acme"

  @smoke @operation:listApplications:200
  Scenario: An admin lists the applications in the order they registered
    When "alice" sends GET "/api/platform/v1/organization/applications" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{Claude.clientId},{Cursor.clientId}" in this order
    And the response value "/data/0/attributes/clientName" is "Claude"
    And the response value "/data/0/attributes/status" is "active"
    And the response value "/data/0/attributes/redirectUris" is "[\"http://127.0.0.1:7777/callback\"]"
    And the response matches the documented schema

  @operation:listApplications:200
  Scenario: Filters, search and sort
    Given "alice" blocked the application "Cursor" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/applications?filter[status]=blocked" to tenant "acme"
    Then the response lists the resources "{Cursor.clientId}" in this order
    When "alice" sends GET "/api/platform/v1/organization/applications?filter[search]=lau" to tenant "acme"
    Then the response lists the resources "{Claude.clientId}" in this order
    When "alice" sends GET "/api/platform/v1/organization/applications?sort=-clientName&page[size]=1" to tenant "acme"
    Then the response lists the resources "{Cursor.clientId}" in this order
    And the response has the value "/links/next"

  @operation:listApplications:200
  Scenario: Applications sort by their last use
    Given "alice" signed in to the application "Cursor" with the scope "openid" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/applications?sort=-lastUsedAt" to tenant "acme"
    Then the response lists the resources "{Cursor.clientId},{Claude.clientId}" in this order
    And the response has the value "/data/0/attributes/lastUsedAt"

  @operation:listApplications:403
  Scenario: A member is refused
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/applications" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listApplications:400
  Scenario: An unknown sort field is a bad request
    When "alice" sends GET "/api/platform/v1/organization/applications?sort=secret" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listApplications:401
  Scenario: Without a credential
    When I send GET "/api/platform/v1/organization/applications" to tenant "acme"
    Then the response status is 401

  @operation:listApplications:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/applications" to tenant "acme"
    Then the response status is 429
