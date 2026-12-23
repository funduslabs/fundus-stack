Feature: Verify the second factor of a sign-in
  `POST /auth/sign-ins/{id}/verify-mfa` completes a sign-in with a code of
  an authenticator app or a recovery code and sets the session cookie. The
  first code of an app enrolled during sign-in activates it and returns its
  recovery codes once.

  @operation:verifyMfaSignIn:200
  Scenario: An operator activates the enrolled app and is signed in
    Given "olga" is an operator
    And I started an operator sign-in of "olga"
    And I verified the emailed code of the operator "olga"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    And I remember the response value "/meta/credential" as "secret"
    And I remember the authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "completed"
    And the response has the value "/meta/credential/9"
    And the response sets the cookie "__Host-fundus_operator_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"
    When I send GET "/api/platform/v1/auth/sessions/current"
    Then the response status is 200
    And the response value "/data/attributes/principalType" is "operator"

  @smoke @operation:verifyMfaSignIn:200
  Scenario: A user signs in with a code of the authenticator app
    Given an organization "acme" that requires MFA with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And I verified the emailed code of "alice" at tenant "acme"
    And I remember an authenticator code of "alice" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "completed"
    And the response sets the cookie "__Host-fundus_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"

  @operation:verifyMfaSignIn:200 @operation:verifyMfaSignIn:422
  Scenario: A user signs in with a recovery code, which is then spent
    Given an organization "acme" that requires MFA with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And I verified the emailed code of "alice" at tenant "acme"
    And I remember a recovery code of "alice" as "recoveryCode"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "recoveryCode": "{recoveryCode}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "completed"
    Given I started a sign-in of "alice" to tenant "acme"
    And "alice" receives 2 mails with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "emailCode"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{emailCode}" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "recoveryCode": "{recoveryCode}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/recoveryCode"

  @operation:verifyMfaSignIn:200 @operation:verifyMfaSignIn:422
  Scenario: A wrong code uses an attempt
    Given an organization "acme" that requires MFA with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And I verified the emailed code of "alice" at tenant "acme"
    And I remember a wrong authenticator code of "alice" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/code"
    And the response matches the documented schema

  @operation:verifyMfaSignIn:200 @operation:verifyMfaSignIn:409
  Scenario: A code before the email code is verified is a conflict
    Given an organization "acme" that requires MFA with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:verifyMfaSignIn:409
  Scenario: A code before an app is enrolled is a conflict
    Given "olga" is an operator
    And I started an operator sign-in of "olga"
    And I verified the emailed code of the operator "olga"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa"
    Then the response status is 409

  @operation:verifyMfaSignIn:200 @operation:verifyMfaSignIn:404
  Scenario: Another browser does not find the sign-in
    Given an organization "acme" that requires MFA with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema

  @operation:verifyMfaSignIn:200 @operation:verifyMfaSignIn:429
  Scenario: Requests per client are limited
    Given an organization "acme" that requires MFA with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And I have used up my rate limit
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
