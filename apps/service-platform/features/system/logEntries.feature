Feature: Log entries of a failed request
  Every log entry is one JSON line on stdout with a fixed message, the
  service, the trace and the caller of the request. Of a caught error it
  holds only the name, the code and the stack trace, never the message, which
  may repeat personal data.

  Background:
    Given an organization "acme" with the owner "alice"

  @replica
  Scenario: A mail service that refuses a mail leaves no trace of the address
    Given the requests of the scenario go to a replica whose mails go to the stand-in mail service
    And the stand-in mail service answers 422
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And the stand-in mail service receives a mail of the kind "invitation" to "carol"
    And the mail "mailId" reaches the stand-in mail service no more within 2 seconds
    And the log of the replica does not contain "carol.{scenario}@mail.test"

  Scenario: The gateway names the caller of a product call that fails
    Given the product "notes" is enabled for the organization "acme"
    When "alice" sends GET "/api/notes/broken" to tenant "acme"
    Then the response status is 502
    And the gateway logs "request failed" once at the level "error" with the caller "alice" of the organization "acme"

  @replica
  Scenario: A replica that starts and stops writes nothing but log entries
    The HTTP server and the crash handlers of Nitro print nothing of their own.
    When the requests of the scenario go to a second replica of the service
    And the replica stops
    Then every line of the stopped replica's output is a log entry
    And the stopped replica logged "service started" and then "service stopping", both at the level "info"
