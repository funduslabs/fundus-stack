Feature: Generate new recovery codes for an authenticator app
  New recovery codes replace the old ones of the app; they are shown once.
  The session must have proven a factor recently.

  Background:
    Given an organization "acme" that requires MFA with the owner "alice"
    And "alice" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "factor"

  @operation:regenerateRecoveryCodesMfaFactor:201
  @event:platform.recovery_codes.generated
  Scenario: A user regenerates its recovery codes
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.recovery_codes.generated"
    When "alice" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/regenerate-recovery-codes" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/remaining" is "10"
    And the response has the value "/meta/credential/9"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.recovery_codes.generated"

  @operation:regenerateRecoveryCodesMfaFactor:409
  Scenario: A pending app has no recovery codes to replace
    Given the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Spare phone" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/id" as "pending"
    When "alice" sends POST "/api/platform/v1/auth/mfa-factors/{pending}/regenerate-recovery-codes" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @replica
  @operation:regenerateRecoveryCodesMfaFactor:403
  Scenario: New recovery codes need a recently confirmed session
    Given the service runs with the setting "platform.durations.reauthentication" set to "5s"
    And 6 seconds pass
    When "alice" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/regenerate-recovery-codes" to tenant "acme"
    Then the response status is 403
    And the response is the error "reauthentication_required"

  @operation:regenerateRecoveryCodesMfaFactor:404
  Scenario: Another user's app is not found
    Given the organization "acme" has the member "bob"
    When "bob" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/regenerate-recovery-codes" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:regenerateRecoveryCodesMfaFactor:401
  Scenario: Without a session nothing is generated
    When I send POST "/api/platform/v1/auth/mfa-factors/{factor}/regenerate-recovery-codes" to tenant "acme"
    Then the response status is 401

  @operation:regenerateRecoveryCodesMfaFactor:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/regenerate-recovery-codes" to tenant "acme"
    Then the response status is 429
