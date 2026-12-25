@replica
Feature: The privacy notice in the mails and on the sign-in
  With `platform.privacy` an installation links its privacy notice below its
  mails, in HTML and plain text and in the language of the mail, and tells the
  sign-in where it is. By default only demos do; with `scope: all` every mail
  and every sign-in does. Only the mails of a demo say who is responsible, and
  its invitations where the address came from and what it is used for: for
  another organization the operator of the installation is not always the one
  responsible. Without the section nothing names a privacy notice.

  Scenario Outline: The mails of a demo link the notice in "<language>" and say who is responsible
    Given the platform links its privacy notice in demos
    And the service of the scenario created the demo "acme" with the owner "alice"
    And "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "defaultLocale": "<language>" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    And the response status is 200
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And "carol" receives a mail with the subject "<invitation>"
    And the mail links the privacy notice in "<language>" and says who is responsible
    And the mail contains "<address source>"
    And the HTML of the mail contains "<address source>"
    And the mail loads nothing from outside
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "dora.{scenario}@mail.test", "displayName": "Dora" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 201
    And "dora" receives a mail with the subject "<welcome>"
    And the mail links the privacy notice in "<language>" and says who is responsible
    When I started a sign-in of "dora" to tenant "acme"
    Then "dora" receives a mail with the subject "<code>"
    And the mail links the privacy notice in "<language>" and says who is responsible
    And the HTML of the mail shows the code of its plain text on its own

    Examples:
      | language | invitation              | welcome             | code              | address source                                                                                                                                                              |
      | en       | You are invited to acme | Welcome to acme     | Your sign-in code | We received your address from the person who invited you. We use it for this invitation and, if you accept it, for your account in acme.                                |
      | de       | Einladung zu acme       | Willkommen bei acme | Ihr Anmeldecode   | Ihre Adresse haben wir von der Person erhalten, die Sie eingeladen hat. Wir nutzen sie für diese Einladung und, wenn Sie sie annehmen, für Ihr Konto in acme. |

  @operation:getSignInMethods:200
  Scenario: By default only the sign-in and the mails of demos link the notice
    Given the platform links its privacy notice in demos
    And the service of the scenario created the demo "acme" with the owner "alice"
    And the service of the scenario created the organization "globex" with the owner "gina"
    When I send GET "/api/platform/v1/auth/sign-in-methods" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/privacyNoticeUrls" is "{\"en\":\"https://kestrel.example/privacy\",\"de\":\"https://kestrel.example/datenschutz\"}"
    When I send GET "/api/platform/v1/auth/sign-in-methods" to tenant "globex"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/privacyNoticeUrls" is "null"
    When I send GET "/api/platform/v1/auth/sign-in-methods"
    Then the response status is 200
    And the response value "/data/attributes/privacyNoticeUrls" is "null"
    When I started a sign-in of "gina" to tenant "globex"
    Then "gina" receives a mail with the subject "Your sign-in code"
    And the mail names no privacy notice and nobody responsible
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "gus.{scenario}@mail.test" } } }
      """
    When "gina" sends POST "/api/platform/v1/organization/invitations" to tenant "globex"
    Then the response status is 201
    And "gus" receives a mail with the subject "You are invited to globex"
    And the mail names no privacy notice and nobody responsible

  Scenario Outline: With the scope all a mail of every kind links the notice in "<language>"
    Given a fresh installation
    And the service runs on that installation with its privacy notice in all mails, reminders every "1s" and the operators' mails in "<language>"
    And "olga" is signed in as an operator
    And "olga" created the tenant "globex"
    And "olga" sets the status of tenant "globex" to "deletion_due"
    And an organization "acme" with the owner "alice"
    And "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "defaultLocale": "<language>" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    And the response status is 200
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    And the response status is 201
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "dora.{scenario}@mail.test", "displayName": "Dora" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 201
    And a mail of every kind arrives in "<language>", each with the privacy notice and nobody responsible
    When I send GET "/api/platform/v1/auth/sign-in-methods"
    Then the response status is 200
    And the response value "/data/attributes/privacyNoticeUrls" is "{\"en\":\"https://kestrel.example/privacy\",\"de\":\"https://kestrel.example/datenschutz\"}"

    Examples:
      | language |
      | en       |
      | de       |
