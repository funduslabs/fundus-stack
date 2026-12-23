@replica
Feature: Mails through the mail service
  With `platform.mail.service` set, the platform writes every mail into its
  queue in the same transaction as the change it belongs to, and a worker
  hands it to the mail service by its contract: signed, once per attempt,
  until the mail service takes it, refuses it or the mail expires. The waits
  between attempts start at `durations.mailRetry` and double, never shorter
  than the `Retry-After` of the mail service. Here the mail service is a
  stand-in at the webhook receiver that answers as the scenario sets.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: The mail service takes a sign-in code
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And that mail expires at most 10 minutes after it was written
    And that mail names the language "en"
    And the mail is written in "en"
    And the HTML of the mail shows the code of its plain text on its own
    And the mail loads nothing from outside
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the mail "mailId" reaches the stand-in mail service no more within 2 seconds
    Given the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 200

  Scenario: A mail the mail service refuses is not tried again
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the stand-in mail service answers 422
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And the mail "mailId" reaches the stand-in mail service no more within 3 seconds
    And the stand-in mail service receives that mail 1 time

  Scenario: A mail service that asks to try again later is tried again no sooner than it asks
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the stand-in mail service answers 503 with Retry-After 2
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And the stand-in mail service receives that mail 2 times
    When the stand-in mail service answers 202
    Then the stand-in mail service takes that mail
    And the stand-in mail service receives that mail 3 times
    And the posts of that mail are at least 2 seconds apart

  Scenario: A mail service that does not answer in time is tried again
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the stand-in mail service holds its answers
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And the stand-in mail service receives that mail 2 times
    When the stand-in mail service answers the held mails with 202
    Then the mail "mailId" reaches the stand-in mail service no more within 3 seconds

  Scenario: A mail service that is down for a while delays a code but does not lose it
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the stand-in mail service answers 503
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    When 3 seconds pass
    And the stand-in mail service answers 202
    Then the stand-in mail service takes that mail
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    Given the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code" to tenant "acme"
    Then the response status is 200

  Scenario: An expired mail is never sent
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the durations:
      | signInCode | 3s |
    And the stand-in mail service answers 503
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And I remember that mail as "expiring"
    When 4 seconds pass
    And the stand-in mail service answers 202
    Then the mail "expiring" reaches the stand-in mail service no more within 3 seconds

  Scenario: A mail written before a restart is sent after it
    Given the requests of the scenario go to a replica whose mail service cannot be reached
    And I started a sign-in of "alice" to tenant "acme"
    When the replica stops
    And another replica whose mails go to the stand-in mail service starts
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And the mail "mailId" reaches the stand-in mail service no more within 2 seconds
    And the stand-in mail service receives that mail 1 time

  Scenario: Two replicas do not send the same mail at the same time
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And another replica whose mails go to the stand-in mail service starts
    And the stand-in mail service holds its answers
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    # Shorter than durations.mailTimeout (2s): neither replica gives up on the post in this time.
    And the mail "mailId" reaches the stand-in mail service no more within 1 second
    When the stand-in mail service answers the held mails with 202
    Then the mail "mailId" reaches the stand-in mail service no more within 3 seconds
    And the stand-in mail service receives that mail 1 time

  Scenario: A new sign-in code replaces the one still waiting
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the durations:
      | signInCodeResend | 1s |
    And the stand-in mail service answers 503
    And I started a sign-in of "alice" to tenant "acme"
    And the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And I remember that mail as "replaced"
    And 1 second passes
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/resend-code" to tenant "acme"
    Then the response status is 200
    When the stand-in mail service answers 202
    Then the stand-in mail service receives a new mail of the kind "sign-in-code" to "alice"
    And the mail "replaced" reaches the stand-in mail service no more within 3 seconds

  Scenario: An invitation goes through the mail service
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And the stand-in mail service receives a mail of the kind "invitation" to "carol"
    And the stand-in mail service receives that mail 1 time

  Scenario: An address that cannot sign in waits as long for the answer as one that can
    The platform writes nothing for an unknown address, but runs the same
    statements, so the answer does not tell which addresses have an account.
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    When I time 8 sign-ins each of "alice" and of "nobody" at tenant "acme", taking turns
    Then both take as long, within 25 percent or 15 milliseconds
    And the stand-in mail service receives no mail of the kind "sign-in-code" to "nobody" within 2 seconds
