Feature: Hand over a mail (createMail)
  The platform posts every system mail to `POST /mails` of the contract of the mail service. The SMTP mail service
  checks the signature, hands the mail to its mail server and translates the answer of the mail server: handed
  over, refused for good, or try again later.

  @smoke @operation:createMail:202
  Scenario: A mail of the platform arrives with HTML and plain text
    Given the configuration "plain" of the service
    When the platform posts a "sign-in-code" mail to "ada@example.com"
    Then the answer is 202
    And Mailpit "plain" has the mail to "ada@example.com"
    And the mail has the HTML and the plain text of the platform as "multipart/alternative"
    And the mail is from the sender of the platform, in its language, with a Message-ID of its ID

  @operation:createMail:202
  Scenario: The client of the platform hands a mail over
    Given the configuration "plain" of the service
    When the client of the platform sends a "invitation" mail to "grace@example.com"
    Then the client has handed the mail over
    And Mailpit "plain" has the mail to "grace@example.com"

  @operation:createMail:202
  Scenario: A mail posted again is not sent twice
    Given the configuration "plain" of the service
    When the platform posts a "sign-in-code" mail to "twice@example.com"
    And the platform posts the same mail again
    And the platform posts the same mail at the same time twice
    Then every answer is 202
    And Mailpit "plain" has 1 mail to "twice@example.com"

  @operation:createMail:202
  Scenario: The service signs in with the user and the password the configuration refers to
    Given the configuration "auth" of the service
    When the platform posts a "sign-in-code" mail to "signed-in@example.com"
    Then the answer is 202
    And Mailpit "auth" has the mail to "signed-in@example.com"

  @operation:createMail:400
  Scenario: A malformed document is refused for good
    Given the configuration "plain" of the service
    When the platform posts a signed document without a subject
    Then the answer is 400 "invalid_request" at "/data/attributes/subject"

  @operation:createMail:400
  Scenario: A document whose ID is not webhook-id is refused for good
    Given the configuration "plain" of the service
    When the platform posts a mail signed under another ID
    Then the answer is 400 "invalid_request" at "/data/id"

  @operation:createMail:401
  Scenario Outline: A request the platform did not sign is not sent
    Given the configuration "plain" of the service
    When a mail to "<recipient>" is posted <how>
    Then the answer is 401 "unauthenticated"
    And Mailpit "plain" has 0 mails to "<recipient>"

    Examples:
      | how                               | recipient            |
      | without a signature               | unsigned@example.com |
      | signed with another secret        | forged@example.com   |
      | signed ten minutes ago            | replayed@example.com |
      | with a body changed after signing | changed@example.com  |

  @operation:createMail:413
  Scenario: A document over 2 MiB is refused for good
    Given the configuration "plain" of the service
    When the platform posts a mail of 3 MiB
    Then the answer is 413 "request_too_large"

  @operation:createMail:415
  Scenario: A body of another media type is refused for good
    Given the configuration "plain" of the service
    When the platform posts a mail as "application/json"
    Then the answer is 415 "unsupported_media_type"

  @operation:createMail:422
  Scenario: An expired mail is refused for good and not sent
    Given the configuration "plain" of the service
    When the platform posts a "sign-in-code" mail to "late@example.com" that expired a minute ago
    Then the answer is 422 "mail_expired"
    And Mailpit "plain" has 0 mails to "late@example.com"

  @operation:createMail:422 @chaos
  Scenario: A recipient the mail server refuses is refused for good
    Given the configuration "chaos" of the service
    And the mail server refuses every recipient with 550
    When the platform posts a "sign-in-code" mail to "unknown@example.com"
    Then the answer is 422 "mail_refused" saying "reply 550"
    And the answer does not name "unknown@example.com"

  @operation:createMail:503
  Scenario: A wrong password is answered with try again later
    Given the configuration "wrong-password" of the service
    When the platform posts a "sign-in-code" mail to "wrong-password@example.com"
    Then the answer is 503 "unavailable" saying "refused the user or the password"
    And Mailpit "auth" has 0 mails to "wrong-password@example.com"

  @operation:createMail:503
  Scenario: A mail server that is down is answered with try again later
    Given the configuration "down" of the service
    When the platform posts a "sign-in-code" mail to "down@example.com"
    Then the answer is 503 "unavailable" saying "cannot be reached"

  @operation:createMail:503
  Scenario: A mail is never sent in plain text when the configuration requires TLS
    Given the configuration "tls-required" of the service
    When the platform posts a "sign-in-code" mail to "plain-text@example.com"
    Then the answer is 503 "unavailable" saying "TLS"
    And Mailpit "plain" has 0 mails to "plain-text@example.com"

  @operation:createMail:503 @chaos
  Scenario: A temporary reply of the mail server is answered with try again later
    Given the configuration "chaos" of the service
    And the mail server refuses every recipient with 451
    When the platform posts a "sign-in-code" mail to "busy@example.com"
    Then the answer is 503 "unavailable" saying "reply 451"
    When the mail server takes mails again
    And the platform posts the same mail again
    Then the answer is 202
    And Mailpit "chaos" has the mail to "busy@example.com"
