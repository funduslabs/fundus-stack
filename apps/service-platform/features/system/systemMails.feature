Feature: System mails in the language of their reader, as HTML and plain text
  Every system mail (sign-in code, invitation, welcome mail, reminder of
  deletions) is one fixed Fundus design in HTML and the same content as plain
  text, so a mail program without HTML shows a complete mail. It is written in
  the language the user chose, else in the default language of the
  organization; an invitation, to someone who has chosen none yet, in the
  organization's. Operators belong to no organization: their mails are in
  `platform.mail.operatorLanguage`, English unless set. Every value people
  enter is shown as text, and the HTML loads nothing from outside. These
  scenarios read the mails the stand-in mail service took;
  `mailService.feature` checks how they are handed over.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: A sign-in code in English, the default of the organization
    When I started a sign-in of "alice" to tenant "acme"
    Then "alice" receives a mail with the subject "Your sign-in code"
    And the mail is written in "en"
    And the mail contains "Your sign-in code is:"
    And the mail contains "It is valid for 10 minutes and works only once."
    And the mail contains "If you did not try to sign in, ignore this mail."
    And the mail contains "This mail was sent automatically by Fundus."
    And the HTML of the mail shows the code of its plain text on its own
    And the HTML of the mail contains "<title>Your sign-in code</title>"
    And the mail names no privacy notice and nobody responsible
    And the mail loads nothing from outside

  Scenario: A sign-in code in German, the language the user chose
    Given "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{alice.id}", "attributes": { "locale": "de" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/auth/me" to tenant "acme"
    And the response status is 200
    When I started a sign-in of "alice" to tenant "acme"
    Then "alice" receives a mail with the subject "Ihr Anmeldecode"
    And the mail is written in "de"
    And the mail contains "Ihr Anmeldecode lautet:"
    And the mail contains "Er ist 10 Minuten gültig und funktioniert nur einmal."
    And the mail contains "Diese E-Mail wurde automatisch von Fundus gesendet."
    And the HTML of the mail shows the code of its plain text on its own
    And the mail loads nothing from outside

  Scenario: A sign-in code in the default language of the organization for a user who chose none
    Given the organization "acme" has the member "bob"
    And "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "defaultLocale": "de" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    And the response status is 200
    When I started a sign-in of "bob" to tenant "acme"
    Then "bob" receives a mail with the subject "Ihr Anmeldecode"
    And the mail is written in "de"

  Scenario: An invitation in the default language of the organization, with the link in both formats
    Given "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "defaultLocale": "de" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    And the response status is 200
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And "carol" receives a mail with the subject "Einladung zu acme"
    And the mail is written in "de"
    And the mail contains "Sie sind eingeladen, acme auf Fundus beizutreten."
    And the mail contains "Einladung annehmen: http://{acme.host}/invitations/accept#token="
    And the mail contains "Die Einladung ist 1 Tag gültig."
    And the HTML of the mail contains ">Einladung annehmen</a>"
    And the mail names no privacy notice and nobody responsible
    And the HTML of the mail contains "href=\"http://{acme.host}/invitations/accept#token="
    And the mail loads nothing from outside

  Scenario: The name of an organization with HTML in it is shown as text
    Given "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "<b>Acme</b> & Co" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    And the response status is 200
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And "carol" receives a mail with the subject "You are invited to <b>Acme</b> & Co"
    And the mail is written in "en"
    And the mail contains "You are invited to join <b>Acme</b> & Co on Fundus."
    And the mail contains "Accept the invitation: http://{acme.host}/invitations/accept#token="
    And the mail contains "If you did not expect this invitation, ignore this mail."
    And the HTML of the mail contains "&lt;b&gt;Acme&lt;/b&gt; &amp; Co"
    And the HTML of the mail does not contain "<b>Acme"
    And the mail loads nothing from outside

  Scenario: A welcome mail in English, the language the user chose in a German organization
    Given "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "defaultLocale": "de" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    And the response status is 200
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "carol.{scenario}@mail.test", "displayName": "Carol", "locale": "en" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 201
    And "carol" receives a mail with the subject "Welcome to acme"
    And the mail is written in "en"
    And the mail contains "An account was created for you in acme on Fundus."
    And the mail contains "Sign in: http://{acme.host}/sign-in"
    And the HTML of the mail contains ">Sign in</a>"
    And the mail names no privacy notice and nobody responsible
    And the mail loads nothing from outside

  Scenario: A welcome mail in the default language of the organization for a user who chose none
    Given "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "defaultLocale": "de" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    And the response status is 200
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "carol.{scenario}@mail.test", "displayName": "Carol" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 201
    And "carol" receives a mail with the subject "Willkommen bei acme"
    And the mail is written in "de"
    And the mail contains "Für Sie wurde ein Konto in acme auf Fundus angelegt."
    And the mail contains "Anmelden: http://{acme.host}/sign-in"
    And the HTML of the mail contains ">Anmelden</a>"
    And the mail loads nothing from outside

  @replica
  Scenario: The mails to operators are in the language of the installation's setting
    Given a fresh installation
    And the service runs on that installation with reminders every "1s" and the operators' mails in "de"
    And "olga" is signed in as an operator
    And "olga" created the tenant "globex"
    And "olga" sets the status of tenant "globex" to "deletion_due"
    When I started an operator sign-in of "olga"
    Then "olga" receives a mail with the subject "Ihr Anmeldecode"
    And the mail is written in "de"
    And the mail contains "Ihr Anmeldecode lautet:"
    And "olga" receives a mail with the subject "Warten auf Löschung"
    And the mail is written in "de"
    And the mail contains "- Organisation globex"
    And the mail contains "/tenants/{globex.id}"
    And the mail contains "Alle ausstehenden Löschungen: http://platform.test:"
    And the HTML of the mail contains ">Alle ausstehenden Löschungen</a>"
    And the HTML of the mail contains "Organisation globex"
    And the mail loads nothing from outside
