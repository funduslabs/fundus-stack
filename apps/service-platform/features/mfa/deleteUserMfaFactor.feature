Feature: Remove an authenticator app
  Users remove their own authenticator apps with the recovery codes. An
  active app needs a recently confirmed session, and the last active app
  stays while MFA is required.

  @operation:deleteUserMfaFactor:204
  @event:platform.mfa_factor.deleted
  Scenario: A pending app is removed
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.mfa_factor.deleted"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Work phone" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/id" as "factor"
    When "alice" sends DELETE "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.mfa_factor.deleted"
    And the delivery value "/data/factorId" is "{factor}"
    When "alice" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    Then the response lists 0 resources

  @operation:deleteUserMfaFactor:204
  Scenario: An active app is removed and the user is no longer isMfaEnabled
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Work phone" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/id" as "factor"
    And I remember the response value "/meta/credential" as "secret"
    And I remember the authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/mfa-factors/{factor}/verify" to tenant "acme"
    When "alice" sends DELETE "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 204
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response value "/data/attributes/isMfaEnabled" is "false"

  @operation:deleteUserMfaFactor:409
  Scenario: The last active app stays while the organization requires MFA
    Given an organization "acme" that requires MFA with the owner "alice"
    And "alice" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "factor"
    When "alice" sends DELETE "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 409
    And the response is the error "mfa_required"
    And the response matches the documented schema

  @replica
  @operation:deleteUserMfaFactor:403
  Scenario: Removing an active app needs a recently confirmed session
    Given an organization "acme" that requires MFA with the owner "alice"
    And "alice" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "factor"
    And the service runs with the setting "platform.durations.reauthentication" set to "5s"
    And 6 seconds pass
    When "alice" sends DELETE "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 403
    And the response is the error "reauthentication_required"
    And the response matches the documented schema

  @operation:deleteUserMfaFactor:404
  Scenario: Another user's app is not found
    Given an organization "acme" that requires MFA with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "factor"
    When "bob" sends DELETE "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteUserMfaFactor:401
  Scenario: Without a session nothing is removed
    Given an organization "acme" with the owner "alice"
    When I send DELETE "/api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserMfaFactor:429
  Scenario: Too many requests are limited
    Given an organization "acme" with the owner "alice"
    And "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 429

  @operation:deleteUserMfaFactor:412
  Scenario: Revoking needs no If-Match, but a stale one is refused
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Work phone" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/id" as "factor"
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteUserMfaFactor:204
  Scenario: The current ETag is accepted
    Given an organization "acme" with the owner "alice"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Work phone" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/id" as "factor"
    When "alice" sends GET "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And "alice" sends DELETE "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 204
