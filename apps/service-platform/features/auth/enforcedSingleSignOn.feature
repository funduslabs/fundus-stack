Feature: Email codes while single sign-on is enforced
  While an organization enforces single sign-on
  (`settings.security.isSsoEnforced`), only its break-glass users get an
  email code. Everyone else gets the same answer as before, so the answer
  reveals nothing. A break-glass user always needs an authenticator app,
  and the session is marked `isBreakGlass`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" added the identity provider "Acme" to "acme"

  @operation:createSignIn:201
  Scenario: A user who is not break-glass gets no code, with the same answer
    Given "alice" enforced single sign-on in "acme"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{carol.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "code_sent"
    And the response value "/data/attributes/attemptsRemaining" is "5"
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{bob.email}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "code_sent"
    And "bob" receives a mail with the subject "Your sign-in code"
    And "carol" has received no mail with the subject "Your sign-in code"

  @operation:verifyEmailCodeSignIn:200 @operation:verifyMfaSignIn:200
  Scenario: A break-glass user signs in with the code and an authenticator app
    Given "alice" enforced single sign-on in "acme"
    And I started a sign-in of "bob" to tenant "acme"
    And "bob" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "mfa_enrollment_required"
    Given the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa" to tenant "acme"
    And I remember the response value "/meta/credential" as "secret"
    And I remember the authenticator code for "{secret}" as "mfaCode"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{mfaCode}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "completed"
    When I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isBreakGlass" is "true"
    And the response value "/data/attributes/hasMfa" is "true"

  @operation:verifyEmailCodeSignIn:422
  Scenario: A code sent before single sign-on was enforced no longer signs in
    Given I started a sign-in of "carol" to tenant "acme"
    And "carol" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And "alice" enforced single sign-on in "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/code"
    And the response sets no cookie "__Host-fundus_session"

  @operation:verifyEmailCodeSignIn:200
  Scenario: Without enforcement every user still signs in with a code
    Given I started a sign-in of "carol" to tenant "acme"
    And "carol" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "completed"
    When I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response value "/data/attributes/isBreakGlass" is "false"
