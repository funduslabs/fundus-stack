Feature: List a service account's client secrets and public keys
  Admins with `platform.manage_service_accounts` list the credentials of a
  service account that are not revoked, with when they were last used.
  Secrets are never listed; anyone else is refused with `403`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "alice" registered a public key for the service account "robot" in "acme"

  @operation:listServiceAccountCredentials:200
  Scenario: An owner lists the credentials, the used one with its last use
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials?sort=-lastUsedAt" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    And the response lists the resources "{robot.credentialId},{robot.keyId}" in this order
    And the response has the value "/data/0/attributes/lastUsedAt"
    And the response value "/data/1/attributes/lastUsedAt" is "null"
    And the response value "/data/0/attributes/kind" is "secret"
    And the response value "/data/1/attributes/kind" is "key"
    And the response has no value "/meta/credential"
    And the response has no value "/data/0/attributes/secret"
    And the response matches the documented schema

  @operation:listServiceAccountCredentials:200
  Scenario: A revoked credential is left out
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.keyId}" to tenant "acme"
    Then the response status is 204
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response lists the resources "{robot.credentialId}" in this order

  @operation:listServiceAccountCredentials:403
  Scenario: A member does not see the credentials
    When "bob" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listServiceAccountCredentials:404
  Scenario: An unknown service account is not found
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/01900000-0004-7756-8e6b-6e6f776e0000/service-account-credentials" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listServiceAccountCredentials:400
  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials?sort=name" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listServiceAccountCredentials:401
  Scenario: Without a credential nothing is listed
    When I send GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 401

  @operation:listServiceAccountCredentials:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 429
