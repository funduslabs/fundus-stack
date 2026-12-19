Feature: List your notifications
  An event whose type the manifest of its product declares as a notification
  notifies every user of its `audience`. A user lists their own, in their
  language (else the organization's default), newest first, with the link to
  the page in the console it is about. They are kept for
  `durations.notificationRetention` and go with their user.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"

  @operation:listNotifications:200
  Scenario: The audience of a declared event lists it in English and German, and nobody else
    When "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    And "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/eventType" is "notes.notebook.shared"
    Then the response status is 200
    And the response value "/data/0/attributes/title" is "A notebook was shared with you"
    And the response value "/data/0/attributes/body" is "Notebook one is yours to read."
    And the response value "/data/0/attributes/isRead" is "false"
    And the response value "/data/0/attributes/link" is "/notes/notebooks/one"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/auth/notifications" to tenant "acme"
    Then the response status is 200
    And the response value "/data" is "[]"
    Given "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "bobEtag"
    And the request header "If-Match" is "{bobEtag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "locale": "de" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    When "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme"
    Then the response value "/data/0/attributes/title" is "Ein Notizbuch wurde mit dir geteilt"
    And the response value "/data/0/attributes/body" is "Du kannst das Notizbuch one lesen."

  @operation:listNotifications:200
  Scenario: The link to what it is about is filled from the event, one segment per field
    When "notes" delivers "notes.notebook.shared" about the notebook "two/b ä" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    Then "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/eventType" is "notes.notebook.shared"
    And the response value "/data/0/attributes/link" is "/notes/notebooks/two%2Fb%20%C3%A4"

  @operation:listNotifications:200
  Scenario: A notification whose event lacks a field of the link has no link
    When "notes" delivers "notes.notebook.shared" about the notebook "" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    Then "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/eventType" is "notes.notebook.shared"
    And the response has no value "/data/0/attributes/link"

  @operation:listNotifications:200
  Scenario: Somebody who chose no language reads in the organization's default
    Given "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "acmeEtag"
    And the request header "If-Match" is "{acmeEtag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "defaultLocale": "de" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    When "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    Then "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/title" is "Ein Notizbuch wurde mit dir geteilt"

  @operation:listNotifications:200
  Scenario: An audience of the whole organization notifies every user, each once
    When "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"tenant"},{"kind":"user","id":"{bob.id}"}]'
    Then "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/body" is "Notebook one is yours to read."
    And "alice" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/body" is "Notebook one is yours to read."
    And the database holds 1 notification of the user "{bob.id}"

  @operation:listNotifications:200
  Scenario: An audience of a team notifies its members
    Given "alice" created the team "devs" in "acme"
    And "alice" added "bob" to the team "devs" in "acme"
    When "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"team","id":"{devs.id}"}]'
    Then "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/body" is "Notebook one is yours to read."
    And the database holds 0 notifications of the user "{alice.id}"

  @operation:listNotifications:200
  Scenario: An audience of a permission notifies those SpiceDB grants it
    # Both are readers of the notebook; only the owner also holds `notes.use`, which reading needs.
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "reader", "subject": "user:{alice.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "reader", "subject": "user:{bob.id}" } }
      ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    When "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"permission","resource":"notes/notebook:nbk_{scenario}","permission":"read"}]'
    Then "alice" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/body" is "Notebook one is yours to read."
    And the database holds 0 notifications of the user "{bob.id}"

  @operation:listNotifications:200
  Scenario: Only declared events with an audience of an enabled product notify, and only users of its organization
    Given an organization "globex" with the owner "gina"
    When "notes" delivers "notes.notebook.created" about the notebook "undeclared" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    And "notes" delivers "notes.notebook.shared" about the notebook "nobody" to tenant "acme" for the audience '[]'
    And "notes" delivers "notes.notebook.shared" about the notebook "stranger" to tenant "acme" for the audience '[{"kind":"user","id":"{gina.id}"},{"kind":"permission","resource":"notes/unknown:x","permission":"read"}]'
    And "notes" delivers "notes.notebook.shared" about the notebook "last" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    Then "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/body" is "Notebook last is yours to read."
    And the database holds 1 notification of the user "{bob.id}"
    And the database holds 0 notifications of the user "{gina.id}"

  @operation:listNotifications:200
  Scenario: An event of a product that is not enabled for the organization notifies nobody
    Given the organization "acme" has the member "carl"
    And the product "notes" is not enabled any more for the organization "acme"
    When "notes" delivers "notes.notebook.shared" about the notebook "off" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    # The outbox has handled the event before the product is enabled again.
    And 1 second passes
    Given the product "notes" is enabled for the organization "acme"
    When "notes" delivers "notes.notebook.shared" about the notebook "on" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    Then "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/body" is "Notebook on is yours to read."
    And the database holds 1 notification of the user "{bob.id}"

  @operation:listNotifications:200
  Scenario: Unread ones are listed alone, newest first and page by page
    When "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    And "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/body" is "Notebook one is yours to read."
    And "notes" delivers "notes.notebook.shared" about the notebook "two" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    And "bob" sends GET "/api/platform/v1/auth/notifications?page[size]=1" to tenant "acme" until the response value "/data/0/attributes/body" is "Notebook two is yours to read."
    And I remember the response value "/links/next" as "next"
    And "bob" sends GET "{next}" to tenant "acme"
    Then the response value "/data/0/attributes/body" is "Notebook one is yours to read."
    When "bob" sends GET "/api/platform/v1/auth/notifications?sort=createdAt" to tenant "acme"
    Then the response value "/data/0/attributes/body" is "Notebook one is yours to read."
    When "bob" sends GET "/api/platform/v1/auth/notifications?filter[isRead]=true" to tenant "acme"
    Then the response value "/data" is "[]"
    When "bob" sends GET "/api/platform/v1/auth/notifications?filter[isRead]=false&fields[notifications]=isRead" to tenant "acme"
    Then the response value "/data/1/attributes" is "{\"isRead\":false}"

  Scenario: A new notification is announced to its receiver on the realtime channel
    When "alice" opens the event stream of tenant "acme"
    And "bob" opens the event stream of tenant "acme"
    And "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"}]'
    Then "bob" receives the event "platform.notification.created"
    And "alice" receives no event "platform.notification.created"

  @operation:listNotifications:200
  Scenario: The notifications of a deleted user are removed
    When "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"tenant"}]'
    And "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/isRead" is "false"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "bobEtag"
    And the request header "If-Match" is "{bobEtag}"
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the database soon holds no notification of the user "{bob.id}"
    And the database holds 1 notification of the user "{alice.id}"

  @operation:listNotifications:200
  Scenario: A notification is deleted once it is older than the retention
    Given the organization "acme" has the member "carl"
    When "notes" delivers "notes.notebook.shared" about the notebook "one" to tenant "acme" for the audience '[{"kind":"user","id":"{bob.id}"},{"kind":"user","id":"{carl.id}"}]'
    And "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/isRead" is "false"
    And "carl" sends GET "/api/platform/v1/auth/notifications" to tenant "acme" until the response value "/data/0/attributes/isRead" is "false"
    And the notifications of the user "{bob.id}" were created 91 days ago
    And the notifications of the user "{carl.id}" were created 89 days ago
    Then the database soon holds no notification of the user "{bob.id}"
    And the database holds 1 notification of the user "{carl.id}"

  @operation:listNotifications:400
  Scenario: An unknown filter value is refused
    When "bob" sends GET "/api/platform/v1/auth/notifications?filter[isRead]=maybe" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listNotifications:401
  Scenario: Listing needs a session
    When I send GET "/api/platform/v1/auth/notifications" to tenant "acme"
    Then the response status is 401
    And the response matches the documented schema

  @operation:listNotifications:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/auth/notifications" to tenant "acme"
    Then the response status is 429
