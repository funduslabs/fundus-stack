Feature: List the applications a user has authorised
  One entry per application with what it may do: sign the user in with
  the agreed claims, and act as the user in products. The user and admins
  with `platform.manage_users` see them; anyone else an empty list.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the application "Claude" is registered in "acme"
    And the application "Cursor" is registered in "acme"
    And "alice" signed in to the application "Claude" with the scope "openid email" in "acme"
    And "alice" authorized the application "Claude" for "notes" in "acme"
    And "alice" signed in to the application "Cursor" with the scope "openid" in "acme"

  Scenario: A user lists their authorised applications
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/applications" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{Claude.clientId},{Cursor.clientId}" in this order
    And the response value "/data/0/attributes/name" is "Claude"
    And the response value "/data/0/attributes/applicationStatus" is "active"
    And the response value "/data/0/attributes/signIn/claims" is "[\"openid\",\"email\"]"
    And the response value "/data/0/attributes/access/0/product" is "notes"
    And the response value "/data/0/relationships/products/data/0/id" is "notes"
    And the response matches the documented schema

  Scenario: Filters
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/applications?filter[product]=notes" to tenant "acme"
    Then the response lists the resources "{Claude.clientId}" in this order
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/applications?filter[application]={Cursor.clientId}" to tenant "acme"
    Then the response lists the resources "{Cursor.clientId}" in this order

  Scenario: Sort and pages
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/applications?sort=-name&page[size]=1&include=application" to tenant "acme"
    Then the response lists the resources "{Cursor.clientId}" in this order
    And the response has the value "/links/next"
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/applications?sort=-lastUsedAt" to tenant "acme"
    Then the response lists the resources "{Cursor.clientId},{Claude.clientId}" in this order

  Scenario: An admin sees a member's, a member not the owner's
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}/applications" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  Scenario: An unknown include is a bad request
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/applications?include=secrets" to tenant "acme"
    Then the response status is 400

  Scenario: Without a credential
    When I send GET "/api/platform/v1/organization/users/{alice.id}/applications" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/applications" to tenant "acme"
    Then the response status is 429
