Feature: Limits of the mails with sign-in codes
  Everybody can ask for a code of an address they know. A code that is out is
  shared: who asks shortly after its mail gets no further one, but can sign in
  with it, so a stranger who asks again and again locks nobody out. The pauses
  between two mails to an address grow from `durations.signInCodeResend` up to
  `durations.signInCodePauseLimit`. `rateLimits.signInCodesPerDay` limits the
  mails of the installation for browsers it does not know. Browsers that
  signed in with the address before have pauses of their own and, like the
  operators, no part in that limit. No answer tells whether an address can
  sign in, so nobody is told when that limit withholds a code.

  Background:
    Given an organization "acme" with the owner "alice"

  @replica @operation:createSignIn:201 @operation:verifyEmailCodeSignIn:200
  Scenario: Many strangers cause one mail, and its code still signs its owner in, once
    Given the organization "acme" has the member "carol"
    And an organization "vault" that requires MFA with the owner "mia"
    And the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | durations.signInCodeResend     | 5m  |
      | durations.signInCodePauseLimit | 2h  |
    And I remember the replica in use as "first"
    When 10 strangers ask for a sign-in code of "alice" at tenant "acme", answered 201
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | durations.signInCodeResend     | 5m  |
      | durations.signInCodePauseLimit | 2h  |
    And I remember the replica in use as "second"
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
    # Two browsers with the same code at the same moment, each at another replica.
    Given I use the browser "left"
    And I ask for a sign-in code of "carol" at tenant "acme"
    And I use the browser "right"
    And I ask for a sign-in code of "carol" at tenant "acme"
    And the stand-in mail service receives a mail of the kind "sign-in-code" to "carol"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    When at the same moment the code "{code}" is entered in the browser "left" at the replica "first" and in the browser "right" at the replica "second", at tenant "acme"
    Then exactly one of the two signs in
    # A shared code is no way around the second factor.
    When 1 stranger asks for a sign-in code of "mia" at tenant "vault", answered 201
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "mia"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    When I ask for a sign-in code of "mia" at tenant "vault"
    And I enter the sign-in code "{code}" at tenant "vault"
    Then the response status is 200
    And the response value "/data/attributes/status" is "mfa_required"
    And the response sets no cookie "__Host-fundus_session"
    And the response sets no cookie "fundus_known_browser"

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

  # The one scenario that sets the limit of the installation: all scenarios of a run share its count.
  @replica @operation:createSignIn:201 @operation:deleteCurrentSession:204
  Scenario: The limit of the installation shows in no answer and leaves operators and known browsers their codes
    Given the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    And the organization "acme" has the member "dave"
    And the organization "acme" has the member "erin"
    And an organization "beta" with the owner "bella"
    And the organization "beta" has the member "alice"
    And "olga" is an operator
    And the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | rateLimits.signInCodesPerDay | 3 |
    And I remember the replica in use as "first"
    And the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | rateLimits.signInCodesPerDay | 3 |
    And I remember the replica in use as "second"
    And I remember the installation's Prometheus metric "fundus_platform_sign_in_refusals_total" with the labels "limit=installation" as "withheld"
    And I use the browser "home"
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    When I enter the sign-in code "{code}" at tenant "acme"
    Then the response status is 200
    # Invented addresses use up nothing.
    When 5 strangers ask for a sign-in code of "nobody" at tenant "acme", answered 201
    And 1 stranger asks for a sign-in code of "bob" at tenant "acme", answered 201
    # Two replicas and one place left.
    And at the same moment strangers ask for sign-in codes of "carol" at the replica "first" and of "dave" at the replica "second", at tenant "acme"
    Then the stand-in mail service has one sign-in code to "carol" and "dave" together after 2 seconds
    And the replicas of the scenario log "sign-in codes of the installation used up for new browsers" once at the level "warn"
    # The browser is known for the address it signed in with, not for another one or at another tenant.
    When I ask for a sign-in code of "erin" at tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "code_sent"
    Given the browser "home" sends its cookies of tenant "acme" to tenant "beta" too
    When I ask for a sign-in code of "alice" at tenant "beta"
    Then the response status is 201
    When 1 stranger asks for a sign-in code of "somebody" at tenant "acme", answered 201
    And 1 stranger asks for a sign-in code of the operator "olga", answered 201
    Then the stand-in mail service has these sign-in codes after 2 seconds:
      | alice    | 1 |
      | bob      | 1 |
      | erin     | 0 |
      | nobody   | 0 |
      | somebody | 0 |
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 201
    And the stand-in mail service has these sign-in codes after 2 seconds:
      | alice | 2 |
    # Signing out forgets the browser, also a copy of its cookies.
    Given the browser "copy" has a copy of the cookies of the browser "home"
    When I send DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 204
    And the response clears the cookie "fundus_known_browser"
    Given I use the browser "copy"
    When I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 201
    And the stand-in mail service has these sign-in codes after 2 seconds:
      | alice | 2 |
    # Of "carol" and "dave" one, "erin", "alice" at the other tenant and in the copy.
    And the installation's Prometheus metric "fundus_platform_sign_in_refusals_total" with the labels "limit=installation" soon grows by 4 since "withheld"

  @replica @operation:createSignIn:429
  Scenario: A browser known at a tenant is not known at the operator address
    Given "olga" is an operator
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "{olga.email}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    And "olga" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    And I use the browser "home"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Olga" } } }
      """
    And I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    And the response sets the cookie "fundus_known_browser" with "Path=/api/platform/v1/auth; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax"
    And the browser "home" sends its cookies of tenant "acme" to the operator address too
    And the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | durations.signInCodeResend     | 60s |
      | durations.signInCodePauseLimit | 2h  |
      | durations.signInCode           | 3s  |
    # Another scenario may have used the same operator address, so the first answer can already be a refusal.
    And I use the browser "stranger"
    And I ask for a sign-in code of the operator "olga"
    When 4 seconds pass
    And I use the browser "home"
    And I ask for a sign-in code of the operator "olga"
    Then the response status is 429

  @replica @operation:resendCodeSignIn:429 @operation:resendCodeSignIn:200
  Scenario: A code can be sent again only once a mail goes out with it, also after others asked
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | durations.signInCodeResend     | 3s  |
      | durations.signInCodePauseLimit | 10m |
    When 1 stranger asks for a sign-in code of "alice" at tenant "acme", answered 201
    And 4 seconds pass
    # The second mail: the pause grows from 3 to 12 seconds.
    And 1 stranger asks for a sign-in code of "alice" at tenant "acme", answered 201
    And I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 201
    When 5 seconds pass
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/resend-code" to tenant "acme"
    Then the response status is 429
    When 9 seconds pass
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/resend-code" to tenant "acme"
    Then the response status is 200
    And the stand-in mail service has these sign-in codes after 2 seconds:
      | alice | 3 |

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

  @operation:createSignIn:429
  Scenario: An IPv6 connection counts by its /48 network
    When strangers at these addresses ask for a sign-in code of "alice" at tenant "acme", answered:
      | 2001:db8:5:1::1 | 201 |
      | 2001:db8:5:2::1 | 201 |
      | 2001:db8:5:3::1 | 201 |
      | 2001:db8:5:4::1 | 429 |
      | 2001:db8:6:4::1 | 201 |

  @operation:createSignIn:429
  Scenario: A known browser has sign-ins of its own
    Given I use the browser "home"
    And I started a sign-in of "alice" to tenant "acme"
    And I verified the emailed code of "alice" at tenant "acme"
    When I ask 12 times for a sign-in code of "alice" at tenant "acme", answered 201
    And I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 429
    And 1 stranger asks for a sign-in code of "alice" at tenant "acme", answered 201

  @operation:deleteUserSession:204
  Scenario Outline: Ending a session forgets its browser, <case>
    Given I use the browser "home"
    And I started a sign-in of "alice" to tenant "acme"
    And I verified the emailed code of "alice" at tenant "acme"
    And I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    And I remember the response value "/data/id" as "session"
    And the browser "copy" has a copy of the cookies of the browser "home"
    When <who> DELETE "/api/platform/v1/organization/users/{alice.id}/sessions/{session}" to tenant "acme"
    Then the response status is 204
    And the response <cookie> "fundus_known_browser"
    # Three sign-ins a network, twelve for a known browser.
    Given I use the browser "copy"
    When I ask 3 times for a sign-in code of "alice" at tenant "acme", answered 201
    And I ask for a sign-in code of "alice" at tenant "acme"
    Then the response status is 429

    Examples:
      | case                 | who           | cookie            |
      | in the browser       | I send        | clears the cookie |
      | from another browser | "alice" sends | sets no cookie    |

  @replica @operation:createInvitation:429
  Scenario: The people in a demo cannot use up the mails of the others
    Given a demo "beta" that ends at "2099-01-15T10:00:00.000Z" with the owner "bella"
    And a demo "gamma" that ends at "2099-01-15T10:00:00.000Z" with the owner "gil"
    And the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:
      | rateLimits.invitationsPerDay | 2 |
      | rateLimits.demoMailsPerDay   | 3 |
      | rateLimits.allDemosMailsPerDay | 4 |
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
    # An ordinary organization has the limit for invitations as well.
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "grace.{scenario}@mail.test" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    And the response status is 201
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "heidi.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 429
    And the response is the error "mail_limit_reached"
    # The demos share four mails: "beta" had three of them, so "gamma" has one.
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "ivan.{scenario}@mail.test" } } }
      """
    When "gil" sends POST "/api/platform/v1/organization/invitations" to tenant "gamma"
    Then the response status is 201
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "judy.{scenario}@mail.test" } } }
      """
    When "gil" sends POST "/api/platform/v1/organization/invitations" to tenant "gamma"
    Then the response status is 429
    And the response is the error "mail_limit_reached"

  @operation:verifyEmailCodeSignIn:200
  Scenario: A demo knows a browser no longer than it runs
    Given a demo "tryout" that ends in 2 days with the owner "tess"
    And I use the browser "home"
    And I started a sign-in of "tess" to tenant "tryout"
    When I verified the emailed code of "tess" at tenant "tryout"
    Then the cookie "fundus_known_browser" of the response lasts at most 2 days
