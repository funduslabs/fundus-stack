Feature: Revoke a personal access token
  Users revoke their own personal access tokens; admins with
  `platform.manage_users` revoke anyone's. A revoked token stops working
  at once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "dave"
    And "bob" created the personal access token "laptop" in "acme"

  Scenario: A user revokes its token and it stops working
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.token.revoked"
    When "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/tokens/{laptop.tokenId}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.token.revoked" whose "/data/tokenId" is "{laptop.tokenId}"
    And the delivery value "/data/reason" is "revoked"
    When "laptop" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  Scenario: An owner revokes a member's token
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/tokens/{laptop.tokenId}" to tenant "acme"
    Then the response status is 204

  Scenario: A token revokes itself
    When "laptop" sends DELETE "/api/platform/v1/organization/users/{bob.id}/tokens/{laptop.tokenId}" to tenant "acme"
    Then the response status is 204
    When "laptop" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  Scenario: Another member cannot revoke it
    When "dave" sends DELETE "/api/platform/v1/organization/users/{bob.id}/tokens/{laptop.tokenId}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: An unknown token is not found
    When "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/tokens/01900000-0009-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404

  Scenario: Without a credential nothing is revoked
    When I send DELETE "/api/platform/v1/organization/users/{bob.id}/tokens/{laptop.tokenId}" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/tokens/{laptop.tokenId}" to tenant "acme"
    Then the response status is 429
