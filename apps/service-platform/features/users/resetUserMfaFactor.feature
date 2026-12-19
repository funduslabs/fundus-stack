Feature: Reset one of a user's authenticator apps
  Admins with `platform.manage_users` reset the app of a user who lost the
  device: the app and its recovery codes are deleted and the user's
  sessions revoked. Only owners reset an owner's app. With MFA required,
  the user enrols again at the next sign-in.

  Background:
    Given an organization "acme" that requires MFA with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "bobFactor"

  @operation:resetUserMfaFactor:200
  @event:platform.user.mfa_reset
  Scenario: An owner resets a user's authenticator app
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.mfa_reset, platform.session.revoked"
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa-factors/{bobFactor}/reset" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{bob.id}"
    And the response value "/data/attributes/isMfaEnabled" is "false"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.user.mfa_reset"
    And the delivery value "/data/factorId" is "{bobFactor}"
    And the webhook receiver receives a delivery of "platform.session.revoked"
    And the delivery value "/data/reason" is "mfa_reset"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa-factors" to tenant "acme"
    Then the response lists 0 resources

  @operation:resetUserMfaFactor:409
  Scenario: Your own app is removed with DELETE, not reset
    Given "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "aliceFactor"
    When "alice" sends POST "/api/platform/v1/organization/users/{alice.id}/mfa-factors/{aliceFactor}/reset" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:resetUserMfaFactor:403
  Scenario: A member cannot reset another user's app
    Given "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "aliceFactor"
    When "bob" sends POST "/api/platform/v1/organization/users/{alice.id}/mfa-factors/{aliceFactor}/reset" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:resetUserMfaFactor:404
  Scenario: An app of another user is not found under this user
    Given "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "aliceFactor"
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa-factors/{aliceFactor}/reset" to tenant "acme"
    Then the response status is 404

  @operation:resetUserMfaFactor:401
  Scenario: Without a session nothing is reset
    When I send POST "/api/platform/v1/organization/users/{bob.id}/mfa-factors/{bobFactor}/reset" to tenant "acme"
    Then the response status is 401

  @operation:resetUserMfaFactor:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa-factors/{bobFactor}/reset" to tenant "acme"
    Then the response status is 429

  @operation:resetUserMfaFactor:403
  Scenario: Only owners reset the app of an owner
    Given the organization "acme" has the admin "carol"
    And "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "aliceFactor"
    When "carol" sends POST "/api/platform/v1/organization/users/{alice.id}/mfa-factors/{aliceFactor}/reset" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:resetUserMfaFactor:200
  Scenario: An admin resets the app of a member
    Given the organization "acme" has the admin "carol"
    When "carol" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa-factors/{bobFactor}/reset" to tenant "acme"
    Then the response status is 200
