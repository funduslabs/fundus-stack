Feature: Limits of the mails with sign-in codes
  Everybody can ask for a code of an address they know. A code that is out is
  shared: who asks shortly after its mail gets no further one, but can sign in
  with it, so a stranger who asks again and again locks nobody out. The pauses
  between two mails to an address grow from `durations.signInCodeResend` up to
  `durations.signInCodePauseLimit`. `rateLimits.signInCodesPerDay` limits the
  mails of the installation for browsers it does not know. Browsers that
  signed in with the address before have pauses of their own and, like the
  operators, no part in that limit. No answer tells whether an address can
  sign in.

  Background:
    Given an organization "acme" with the owner "alice"

  @replica @operation:createSignIn:201 @operation:verifyEmailCodeSignIn:200
  Scenario: Many strangers cause one mail, and its code still signs its owner in, once
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | durations.signInCodeResend     | 30s |
      | durations.signInCodePauseLimit | 2h  |
    When 10 strangers ask for a sign-in code of "alice" at tenant "acme", answered 201
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | durations.signInCodeResend     | 30s |
      | durations.signInCodePauseLimit | 2h  |
    And I use the browser "stranger"
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "strange"
    Given I use the browser "new"
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 201
    When I enter the sign-in code "{code}" at tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "completed"
    And the stand-in mail service has these sign-in codes after 2 seconds:
      | alice | 1 |
    Given I use the browser "stranger"
    When I send GET "/api/platform/v1/auth/sign-ins/{strange}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "code_sent"
    Given the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{strange}/verify-email-code" to tenant "acme"
    Then the response status is 422
    # A used code is replaced, and nobody else sees a difference to one that is still out.
    When 2 strangers ask for a sign-in code of "alice" at tenant "acme", answered 201
    Then the stand-in mail service has these sign-in codes after 2 seconds:
      | alice | 2 |

  @replica @operation:createSignIn:429
  Scenario: Between two mails a new browser waits once the code expired, a known one does not
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | durations.signInCodeResend     | 60s |
      | durations.signInCodePauseLimit | 2h  |
      | durations.signInCode           | 10s |
    And I use the browser "home"
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    When I enter the sign-in code "{code}" at tenant "acme"
    Then the response status is 200
    And the response sets the cookie "fundus_known_browser" with "Path=/api/platform/v1/auth; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax"
    When 1 stranger asks for a sign-in code of "nobody" at tenant "acme", answered 201
    And 11 seconds pass
    Then 3 strangers ask for a sign-in code of "alice" at tenant "acme", answered 429
    And 3 strangers ask for a sign-in code of "nobody" at tenant "acme", answered 429
    And the response is the error "rate_limited"
    And the response asks to wait at least 10 seconds
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 201
    And the stand-in mail service has these sign-in codes after 2 seconds:
      | alice  | 2 |
      | nobody | 0 |

  @replica @operation:createSignIn:429 @operation:deleteCurrentSession:204
  Scenario: The limit of the installation leaves operators and known browsers their codes
    Given the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And "olga" is an operator
    And the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | rateLimits.signInCodesPerDay | 2 |
    And I remember the installation's Prometheus metric "fundus_platform_sign_in_refusals_total" with the labels "limit=installation" as "refusals"
    And I use the browser "home"
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    When I enter the sign-in code "{code}" at tenant "acme"
    Then the response status is 200
    # Invented addresses use up nothing.
    When 5 strangers ask for a sign-in code of "nobody" at tenant "acme", answered 201
    And 1 stranger asks for a sign-in code of "bob" at tenant "acme", answered 201
    Then the replica logs "sign-in codes of the installation used up for new browsers" at the level "warn"
    When 1 stranger asks for a sign-in code of "carol" at tenant "acme", answered 429
    And 1 stranger asks for a sign-in code of "somebody" at tenant "acme", answered 429
    And 1 stranger asks for a sign-in code of the operator "olga", answered 201
    And I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 201
    And the stand-in mail service has these sign-in codes after 2 seconds:
      | alice  | 2 |
      | bob    | 1 |
      | carol  | 0 |
      | nobody | 0 |
    And the installation's Prometheus metric "fundus_platform_sign_in_refusals_total" with the labels "limit=installation" soon grows by 2 since "refusals"
    # Signing out forgets the browser, also a copy of its cookies.
    Given the browser "copy" has a copy of the cookies of the browser "home"
    When I send DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 204
    And the response clears the cookie "fundus_known_browser"
    # Her first code was used a moment ago, which a refusal would tell; so the answer is the usual one, without a mail.
    Given I use the browser "copy"
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 201
    And the stand-in mail service has these sign-in codes after 2 seconds:
      | alice | 2 |

  @operation:createSignIn:429
  Scenario: One client network cannot take all sign-ins of an address
    Given I use the browser "stranger"
    And I started a sign-in of "alice" to tenant "acme"
    And I started a sign-in of "alice" to tenant "acme"
    And I started a sign-in of "alice" to tenant "acme"
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 429
    # Three per network and twelve over all networks (`createTestConfig`).
    And 9 strangers ask for a sign-in code of "alice" at tenant "acme", answered 201
    And 1 stranger asks for a sign-in code of "alice" at tenant "acme", answered 429

  @replica @operation:createInvitation:429
  Scenario: The people in a demo cannot use up the mails of the others
    Given a demo "beta" that ends at "2099-01-15T10:00:00.000Z" with the owner "bella"
    And the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | rateLimits.invitationsPerDay | 2 |
      | rateLimits.demoMailsPerDay   | 3 |
      | rateLimits.allDemosMailsPerDay | 100 |
    And I use the browser "home"
    When I ask for a sign-in code of "bella" at tenant "beta"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "bella"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    When I enter the sign-in code "{code}" at tenant "beta"
    Then the response status is 200
    # An invitation and the same one again are the two of the day.
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    When "bella" sends POST "/api/platform/v1/organization/invitations" to tenant "beta"
    Then the response status is 201
    And I remember the response value "/data/id" as "invitation"
    When "bella" sends POST "/api/platform/v1/organization/invitations/{invitation}/resend" to tenant "beta"
    Then the response status is 200
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "dave.{scenario}@mail.test" } } }
      """
    When "bella" sends POST "/api/platform/v1/organization/invitations" to tenant "beta"
    Then the response status is 429
    And the response is the error "mail_limit_reached"
    And the response asks to wait at least 3600 seconds
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "erin.{scenario}@mail.test", "displayName": "Erin" } } }
      """
    When "bella" sends POST "/api/platform/v1/organization/users" to tenant "beta"
    Then the response status is 429
    # The third mail of the demo is a code for its known browser, then it has none left.
    When I ask for a sign-in code of "bella" at tenant "beta"
    Then the response status is 201
    And the stand-in mail service receives a new mail of the kind "sign-in-code" to "bella"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    When I enter the sign-in code "{code}" at tenant "beta"
    Then the response status is 200
    When 2 seconds pass
    And I ask for a sign-in code of "bella" at tenant "beta"
    Then the response status is 429
    And the response asks to wait at least 3600 seconds
    # Other browsers have the limit of the installation, other organizations their own.
    When 1 stranger asks for a sign-in code of "bella" at tenant "beta", answered 201
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "frank.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
