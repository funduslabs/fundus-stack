Feature: List a service account's tokens
  Admins with `platform.manage_service_accounts` list the API tokens of a
  service account that are not revoked, with when they were last used.
  Secrets are never listed; anyone else gets an empty list.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "alice" created the API token "spare" of the service account "robot" in "acme"
    And "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"

  Scenario: An owner lists the tokens, the used one with its last use
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/tokens?sort=-lastUsedAt" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{robot.tokenId},{spare.tokenId}" in this order
    And the response has the value "/data/0/attributes/lastUsedAt"
    And the response value "/data/1/attributes/lastUsedAt" is "null"
    And the response has no value "/meta/secret"
    And the response matches the documented schema

  Scenario: A member sees no tokens
    When "bob" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/tokens?sort=name" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Without a credential nothing is listed
    When I send GET "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 429
