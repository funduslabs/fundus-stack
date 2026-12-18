Feature: Revoke an application's access and its tokens
  Revokes the user's consents for the application in every product and
  for sign-in, and its access and refresh tokens, at once. The
  application must ask for consent again.

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "Claude" is registered in "acme"
    And "alice" signed in to the application "Claude" with the scope "openid" in "acme"

  @operation:deleteUserApplication:204
  @event:platform.authorized_application.revoked
  Scenario: A user revokes an application
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.authorized_application.revoked"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.authorized_application.revoked" whose "/data/applicationId" is "{Claude.clientId}"
    When "Claude" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    Given I remember a PKCE verifier as "v"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    Then the response redirects to "http://{acme.host}/consent"

  @operation:deleteUserApplication:403
  @operation:deleteUserApplication:204
  Scenario: An admin revokes a member's application; a member cannot
    Given the organization "acme" has the member "bob"
    And "bob" signed in to the application "Claude" with the scope "openid" in "acme"
    When "bob" sends DELETE "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 204

  @operation:deleteUserApplication:404
  Scenario: An application never authorised is not found
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/authorized-applications/01900000-0011-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404

  @operation:deleteUserApplication:401
  Scenario: Without a credential
    When I send DELETE "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserApplication:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 429

  @operation:deleteUserApplication:412
  Scenario: Revoking needs no If-Match, but a stale one is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteUserApplication:204
  Scenario: The current ETag is accepted
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 204
