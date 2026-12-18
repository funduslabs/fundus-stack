Feature: Revoke a client secret or public key of a service account
  Admins with `platform.manage_service_accounts` revoke a credential; it stops
  working at once, and so do the access tokens it got.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"

  @operation:deleteServiceAccountCredential:204 @operation:deleteServiceAccountCredential:404
  Scenario: An owner revokes the client secret and its access token stops working
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account_credential.revoked"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.service_account_credential.revoked" whose "/data/credentialId" is "{robot.credentialId}"
    And the delivery value "/data/reason" is "revoked"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 404

  @operation:deleteServiceAccountCredential:404
  Scenario: A credential of another service account is not found
    Given the organization "acme" has the service account "other"
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{other.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteServiceAccountCredential:403
  Scenario: A member without the permission is refused
    When "bob" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteServiceAccountCredential:401
  Scenario: Without a credential nothing is revoked
    When I send DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 401

  @operation:deleteServiceAccountCredential:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 429

  @operation:deleteServiceAccountCredential:412
  Scenario: Revoking needs no If-Match, but a stale one is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteServiceAccountCredential:204
  Scenario: The current ETag is accepted
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 204
