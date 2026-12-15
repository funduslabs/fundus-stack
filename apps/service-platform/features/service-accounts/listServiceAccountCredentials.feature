Feature: List a service account's client secrets and public keys
  Admins with `platform.manage_service_accounts` list the credentials of a
  service account that are not revoked, with when they were last used.
  Secrets are never listed; anyone else gets an empty list.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "alice" registered a public key for the service account "robot" in "acme"

  Scenario: An owner lists the credentials, the used one with its last use
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/credentials?sort=-lastUsedAt" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    And the response lists the resources "{robot.credentialId},{robot.keyId}" in this order
    And the response has the value "/data/0/attributes/lastUsedAt"
    And the response value "/data/1/attributes/lastUsedAt" is "null"
    And the response value "/data/0/attributes/kind" is "secret"
    And the response value "/data/1/attributes/kind" is "key"
    And the response has no value "/meta/secret"
    And the response has no value "/data/0/attributes/secret"
    And the response matches the documented schema

  Scenario: A revoked credential is left out
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/credentials/{robot.keyId}" to tenant "acme"
    Then the response status is 204
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/credentials" to tenant "acme"
    Then the response lists the resources "{robot.credentialId}" in this order

  Scenario: A member sees no credentials
    When "bob" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/credentials" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/credentials?sort=name" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Without a credential nothing is listed
    When I send GET "/api/platform/v1/organization/service-accounts/{robot.id}/credentials" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/credentials" to tenant "acme"
    Then the response status is 429
