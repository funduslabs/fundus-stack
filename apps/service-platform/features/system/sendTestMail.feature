Feature: The server command send-test-mail checks the mail service
  An operator checks the mail service of the installation before anybody
  needs it: `send-test-mail <email>` sends a test mail of the kind `test`
  straight to the mail service of `platform.mail.service`, past the queue,
  and says whether the mail service accepted it. It asks `GET /status`
  first, so a wrong address, a wrong secret and a refused mail are different
  errors. It changes nothing and emits no event. Here the mail service is the
  scenario's stand-in at the webhook receiver.

  @smoke
  Scenario: The mail service accepts the test mail
    When the server command "send-test-mail nora.{scenario}@mail.test" runs against the stand-in mail service
    Then the command succeeds and says "accepted the test mail"
    And the stand-in mail service receives a mail of the kind "test" to "nora"
    And the mail loads nothing from outside

  Scenario: A test mail the mail service refuses is reported as refused
    Given the stand-in mail service answers 422
    When the server command "send-test-mail nora.{scenario}@mail.test" runs against the stand-in mail service
    Then the command fails and says "Refused: the mail service at"
    And the command fails and says "(status 422)"

  Scenario: A mail service that refuses the signature is reported as a wrong secret
    Given the stand-in mail service refuses the signature of the platform
    When the server command "send-test-mail nora.{scenario}@mail.test" runs against the stand-in mail service
    Then the command fails and says "Wrong secret: the mail service at"

  Scenario: A mail service that cannot be reached is reported as a wrong address
    When the server command "send-test-mail nora.{scenario}@mail.test" runs against a mail service that cannot be reached
    Then the command fails and says "Wrong address:"
    And the command fails and says "does not answer"

  Scenario: The command refuses a call without an address
    When the server command "send-test-mail not-an-address" runs against the stand-in mail service
    Then the command fails and says "Usage: send-test-mail <email>"
