Feature: Get a client secret or public key of a service account
  Admins with `platform.manage_service_accounts` read one credential of a
  service account, with its `ETag`, never its secret.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"

  @operation:getServiceAccountCredential:200
  Scenario: An owner reads a credential
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{robot.credentialId}"
    And the response value "/data/relationships/serviceAccount/data/id" is "{robot.id}"
    And the response has no value "/meta/credential"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getServiceAccountCredential:403
  Scenario: A member without platform.manage_service_accounts gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:getServiceAccountCredential:404
  Scenario: An unknown credential is not found
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/01900000-0011-7756-8e6b-6e6f{scenario}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getServiceAccountCredential:401
  Scenario: Without a credential nothing is read
    When I send GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 401

  @operation:getServiceAccountCredential:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 429
