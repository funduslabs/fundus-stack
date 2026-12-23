Feature: Send a new sign-in code
  `POST /auth/sign-ins/{id}/resend-code` mails a new code to a sign-in in
  `code_sent`: the previous code stops working and the expiry restarts.
  Resends are limited in number and in time (`resendAvailableAt`).

  Background:
    Given an organization "acme" with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"

  @operation:resendCodeSignIn:200
  Scenario: A new code replaces the previous one
    Given "alice" receives a mail with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "oldCode"
    When 1 second passes
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/resend-code" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "code_sent"
    And "alice" receives 2 mails with the subject "Your sign-in code"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "newCode"
    Given the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{oldCode}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 422
    Given the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{newCode}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "completed"

  @operation:resendCodeSignIn:429
  Scenario: A resend before resendAvailableAt is limited
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/resend-code" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "Retry-After"
    And the response matches the documented schema

  @operation:resendCodeSignIn:409
  Scenario: A verified sign-in sends no new code
    Given I verified the emailed code of "alice" at tenant "acme"
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/resend-code" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:resendCodeSignIn:404
  Scenario: Another browser does not find the sign-in
    When "alice" sends POST "/api/platform/v1/auth/sign-ins/{signIn}/resend-code" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema
