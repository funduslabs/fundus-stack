Feature: Create a token for a service account
  Admins with `platform.manage_service_accounts` create API tokens that
  service accounts authenticate with. The secret is random, shown once and
  stored only as its hash; the token carries no rights of its own.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"

  Scenario: An owner creates a token the service account then uses
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.token.created"
    And I remember the time in 86400 seconds as "tomorrow"
    And the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "deploy", "expiresAt": "{tomorrow}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 201
    And the response has the header "ETag"
    And the response has the value "/meta/secret"
    And the response value "/data/attributes/name" is "deploy"
    And the response value "/data/relationships/serviceAccount/data/id" is "{robot.id}"
    And the response matches the documented schema
    And I remember the response value "/meta/secret" as "deploy.token"
    And I remember the response value "/data/id" as "deploy.tokenId"
    And the webhook receiver receives a delivery of "platform.token.created" whose "/data/tokenId" is "{deploy.tokenId}"
    And the delivery value "/data/principalType" is "service_account"
    And tenant "acme" stores the token "deploy" only as its hash
    Given "deploy" uses the bearer token "{deploy.token}"
    When "deploy" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 200

  Scenario: Without an expiry a token gets the longest lifetime the installation allows
    Given the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "forever" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 201
    And the response has the value "/data/attributes/expiresAt"

  Scenario: A name is used once among the account's tokens
    Given the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "robot token" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 409
    And the response is the error "name_taken"
    And the response matches the documented schema

  Scenario: An expiry beyond the longest lifetime is refused
    Given I remember the time in 43200000 seconds as "in500Days"
    And the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "late", "expiresAt": "{in500Days}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/expiresAt"
    And the response matches the documented schema

  Scenario: A name is required
    Given the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: A member without the permission gets not found
    Given the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "stolen" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema

  Scenario: A service account cannot mint tokens for itself
    Given the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "more" } } }
      """
    When "robot" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 404

  Scenario: Without a credential nothing is created
    Given the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "anonymous" } } }
      """
    When I send POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "again" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/tokens" to tenant "acme"
    Then the response status is 429
