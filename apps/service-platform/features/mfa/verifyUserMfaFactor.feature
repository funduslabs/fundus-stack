Feature: Activate an authenticator app with its first code
  The first code of a pending app activates it, marks the user
  `isMfaEnabled` and returns its recovery codes once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Work phone" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/id" as "factor"
    And I remember the response value "/meta/credential" as "secret"

  @smoke @operation:verifyUserMfaFactor:200
  @event:platform.mfa_factor.activated
  Scenario: The first code activates the app
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.mfa_factor.activated, platform.recovery_codes.generated"
    And I remember the authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/verify" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the response has the value "/meta/credential/9"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.mfa_factor.activated"
    And the webhook receiver receives a delivery of "platform.recovery_codes.generated"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response value "/data/attributes/isMfaEnabled" is "true"

  @operation:verifyUserMfaFactor:200 @operation:verifyUserMfaFactor:409
  Scenario: An active app cannot be activated again
    Given I remember the authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/verify" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/verify" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"

  @operation:verifyUserMfaFactor:422
  Scenario: A wrong code is refused
    Given I remember a wrong authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/verify" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/code"
    And the response matches the documented schema

  @operation:verifyUserMfaFactor:404
  Scenario: Another user's app is not found
    Given the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/verify" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:verifyUserMfaFactor:401
  Scenario: Without a session nothing is activated
    Given the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When I send POST "/api/platform/v1/auth/mfa-factors/{factor}/verify" to tenant "acme"
    Then the response status is 401

  @operation:verifyUserMfaFactor:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/verify" to tenant "acme"
    Then the response status is 429
