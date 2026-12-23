Feature: Verify the emailed code
  `POST /auth/sign-ins/{id}/verify-email-code` completes a sign-in in
  `code_sent` and sets the session cookie, unless the account needs a code
  of its authenticator app (`mfa_required`) or must enrol one first
  (`mfa_enrollment_required`). A wrong code uses an attempt and is `422`;
  without attempts left the sign-in is `failed`.

  @smoke @operation:verifyEmailCodeSignIn:200
  @event:platform.session.created
  Scenario: A user without MFA is signed in
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.session.created"
    And I started a sign-in of "alice" to tenant "acme"
    And "alice" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "completed"
    And the response value "/data/relationships/session/data/type" is "sessions"
    And the response sets the cookie "__Host-fundus_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"
    And the webhook receiver receives a delivery of "platform.session.created" whose "/actor/id" is "{alice.id}"
    When I send GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/email" is "{alice.email}"

  @operation:verifyEmailCodeSignIn:200 @operation:verifyEmailCodeSignIn:409
  Scenario: A retried verification is not replayed with its session cookie
    Given an organization "acme" with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And "alice" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the request header "Idempotency-Key" is "verify-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    And the response status is 200
    And the response header "cache-control" is "no-store"
    Given the request header "Idempotency-Key" is "verify-{scenario}"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response sets no cookie "__Host-fundus_session"

  @operation:verifyEmailCodeSignIn:200
  Scenario: A user with an authenticator app needs its code next
    Given an organization "acme" that requires MFA with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And "alice" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "mfa_required"
    And the response sets no cookie "__Host-fundus_session"

  @operation:verifyEmailCodeSignIn:200
  Scenario: An operator without an authenticator app must enrol one
    Given "olga" is an operator
    And I started an operator sign-in of "olga"
    And "olga" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "mfa_enrollment_required"
    And the response sets no cookie "__Host-fundus_operator_session"

  @operation:verifyEmailCodeSignIn:422
  Scenario: A wrong code uses an attempt
    Given an organization "acme" with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000000" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/code"
    And the response matches the documented schema
    When I send GET "/api/platform/v1/auth/sign-ins/{signIn}" to tenant "acme"
    Then the response value "/data/attributes/attemptsRemaining" is "4"

  @operation:verifyEmailCodeSignIn:422
  Scenario: An address without an account never signs in, and looks like one that has an account
    Given an organization "acme" with the owner "alice"
    And I started a sign-in of "nobody" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "123456" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/code"
    When I send GET "/api/platform/v1/auth/sign-ins/{signIn}" to tenant "acme"
    Then the response value "/data/attributes/attemptsRemaining" is "4"

  @operation:verifyEmailCodeSignIn:409 @operation:verifyEmailCodeSignIn:422
  @event:platform.sign_in.failed
  Scenario: Without attempts left the sign-in fails
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.sign_in.failed"
    And I started a sign-in of "alice" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000000" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000001" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000002" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000003" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000004" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 422
    When I send GET "/api/platform/v1/auth/sign-ins/{signIn}" to tenant "acme"
    Then the response value "/data/attributes/status" is "failed"
    And the webhook receiver receives a delivery of "platform.sign_in.failed"
    Given "alice" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"

  @replica
  @operation:verifyEmailCodeSignIn:409
  Scenario: An expired sign-in cannot be completed
    Given an organization "acme" with the owner "alice"
    And the service runs with the setting "platform.durations.signInCode" set to "5s"
    And I started a sign-in of "alice" to tenant "acme"
    And "alice" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    When 6 seconds pass
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 409
    And the response matches the documented schema

  @operation:verifyEmailCodeSignIn:404
  Scenario: Another browser cannot complete the sign-in
    Given an organization "acme" with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "123456" } } }
      """
    When "alice" sends POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:verifyEmailCodeSignIn:429
  Scenario: Requests per client are limited
    Given an organization "acme" with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"
    And I have used up my rate limit
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "123456" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
