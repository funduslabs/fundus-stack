Feature: Create a personal access token
  Users with `platform.create_personal_access_token` (every member) create
  personal access tokens for themselves only, so no one mints a token that
  acts as someone else. The secret is shown once and stored only as its
  hash; the token identifies the user and carries no rights of its own.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: A member creates a token and acts as itself with it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.token.created"
    And the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "laptop" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 201
    And the response has the header "ETag"
    And the response has the value "/meta/secret"
    And the response value "/data/type" is "personal-access-tokens"
    And the response matches the documented schema
    And I remember the response value "/meta/secret" as "laptop.token"
    And I remember the response value "/data/id" as "laptop.tokenId"
    And the webhook receiver receives a delivery of "platform.token.created" whose "/data/tokenId" is "{laptop.tokenId}"
    And the delivery value "/data/principalId" is "{bob.id}"
    And tenant "acme" stores the token "laptop" only as its hash
    Given "laptop" uses the bearer token "{laptop.token}"
    When "laptop" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{bob.id}"

  Scenario: A name is used once among the user's tokens
    Given "bob" created the personal access token "ci" in "acme"
    And the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "ci token" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 409
    And the response is the error "name_taken"
    And the response matches the documented schema

  Scenario: The name of a revoked token can be used again
    Given "bob" created the personal access token "ci" in "acme"
    And "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/tokens/{ci.tokenId}" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "ci token" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 201

  Scenario: The expiry must be in the future
    Given I remember the time in -60 seconds as "aMinuteAgo"
    And the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "old", "expiresAt": "{aMinuteAgo}" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/expiresAt"
    And the response matches the documented schema

  Scenario: A token of another type is invalid
    Given the request body is:
      """
      { "data": { "type": "api-tokens", "attributes": { "name": "wrong" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 400

  Scenario: Nobody creates a token for someone else
    Given the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "impersonation" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: A user without the permission gets not found
    Given I remember the member role of "acme" as "memberRole"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{memberRole}", "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/roles/{memberRole}" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "denied" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 404

  Scenario: Without a credential nothing is created
    Given the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "anonymous" } } }
      """
    When I send POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "again" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    Then the response status is 429
