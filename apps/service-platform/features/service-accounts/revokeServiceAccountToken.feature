Feature: Revoke a service-account token
  Admins with `platform.manage_service_accounts` revoke an API token; it
  stops working at once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"

  Scenario: An owner revokes a token and it stops working
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.token.revoked"
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/tokens/{robot.tokenId}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.token.revoked" whose "/data/tokenId" is "{robot.tokenId}"
    And the delivery value "/data/reason" is "revoked"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/tokens/{robot.tokenId}" to tenant "acme"
    Then the response status is 404

  Scenario: A token of another service account is not found
    Given the organization "acme" has the service account "other"
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{other.id}/tokens/{robot.tokenId}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: A member without the permission gets not found
    When "bob" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/tokens/{robot.tokenId}" to tenant "acme"
    Then the response status is 404

  Scenario: Without a credential nothing is revoked
    When I send DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/tokens/{robot.tokenId}" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/tokens/{robot.tokenId}" to tenant "acme"
    Then the response status is 429
