@replica
Feature: The mail queue
  A mail waits in `mail_message` with its recipient, subject and text
  encrypted, so a copy of the database shows no code, link or address, and
  the log names a mail only by its id and kind. A mail leaves the queue once
  the mail service takes it, and with its user or invitation.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: A waiting sign-in code is in no table and no log
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the stand-in mail service holds its answers
    When I started a sign-in of "alice" to tenant "acme"
    Then the stand-in mail service receives a mail of the kind "sign-in-code" to "alice"
    And I remember the text matching "code is:\s+(\d{6})" in the mail as "code"
    And the mail queue of "acme" soon holds 1 mail
    And no mail in the queue of "acme" holds "{alice.email}"
    And no mail in the queue of "acme" holds "Your sign-in code"
    And the schema "platform" holds "code is {code}" in no table
    And the schema "platform" holds "\"{code}\"" in no table
    And the log of the replica does not contain "{alice.email}"
    And the log of the replica does not contain "code is {code}"
    And the log of the replica does not contain "\"{code}\""
    When the stand-in mail service answers the held mails with 202
    Then the mail queue of "acme" soon holds 0 mails

  Scenario: Deleting a user removes the mails waiting for them
    Given the organization "acme" has the member "bob"
    And the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the stand-in mail service answers 503
    And I started a sign-in of "bob" to tenant "acme"
    And the mail queue of "acme" soon holds 1 mail
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the mail queue of "acme" soon holds 0 mails

  Scenario: Revoking an invitation removes its waiting mail
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the stand-in mail service answers 503
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    And the response status is 201
    And I remember the response value "/data/id" as "invitation"
    And I remember the response header "ETag" as "etag"
    And the mail queue of "acme" soon holds 1 mail
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 200
    And the mail queue of "acme" soon holds 0 mails
