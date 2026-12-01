Feature: List a user's personal access tokens
  Users list their own personal access tokens that are not revoked; admins
  with `platform.manage_users` see them to revoke tokens of others. Secrets
  are never listed; anyone else gets an empty list.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "dave"
    And "bob" created the personal access token "laptop" in "acme"
    And "bob" created the personal access token "ci" in "acme"
    And "ci" sends GET "/api/platform/v1/auth/me" to tenant "acme"

  Scenario: A user lists its own tokens, the used one with its last use
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/tokens?sort=-lastUsedAt" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{ci.tokenId},{laptop.tokenId}" in this order
    And the response has the value "/data/0/attributes/lastUsedAt"
    And the response value "/data/1/attributes/lastUsedAt" is "null"
    And the response matches the documented schema

  Scenario: A token lists the tokens of its user
    When "ci" sends GET "/api/platform/v1/organization/users/{bob.id}/tokens?fields[personal-access-tokens]=name" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    And the response has no value "/data/0/attributes/createdAt"

  Scenario: An owner sees the tokens of a member
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response lists 2 resources

  Scenario: Another member sees none
    When "dave" sends GET "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  Scenario: A cursor the service did not make is rejected
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/tokens?page[after]=not-a-cursor" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "page[after]"
    And the response matches the documented schema

  Scenario: Without a credential nothing is listed
    When I send GET "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 429
