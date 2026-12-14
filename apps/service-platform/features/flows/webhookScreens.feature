Feature: Admins forward events to their own endpoints in the console
  The host `app-platform` has the organization's webhook screens
  (ADR G-0011 §8.6, ADR G-0012 §9.4): subscriptions with their status,
  adding one whose signing secret is shown once, and per subscription the
  delivery log of the last 30 days with redelivery. A SIEM receives the
  audit events of a product this way. The screens need
  `platform.manage_webhooks`. These scenarios open the host in a browser
  (jsdom) against the real service and the scenario's webhook receiver.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"

  Scenario: An owner subscribes the webhook receiver to a product's events, sees the delivery and redelivers it
    When "alice" opens "/organization/webhooks" of tenant "acme" in the browser
    Then the page shows the heading "Webhooks"
    And the page shows "No webhooks yet"
    When I press "Add webhook" on the page
    And I fill in "Endpoint URL" with "{webhookReceiver}" on the page
    And I fill in "Event types" with "notes.*" on the page
    And I press "Create webhook" in the dialog on the page
    Then the page shows "Copy the secret now. It is not shown again."
    When I press "Done" in the dialog on the page
    Then the page shows the heading "{webhookReceiver}"
    And the page shows "No deliveries yet"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "events", "id": "01900000-000c-7000-8000-0000{scenario}", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-12-01T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives a delivery of "notes.notebook.created"
    When I reload the page
    Then the page shows "notes.notebook.created"
    And the page shows "Succeeded"
    When I press the first control named "Redeliver notes.notebook.created" and more on the page
    Then the page shows "The event is delivered again."
    And the page shows "Redelivery"
    And the webhook receiver receives 2 deliveries of "notes.notebook.created" with the same webhook-id
    And the page has no script errors

  Scenario: A member without the permission neither sees nor opens the screens
    When "bob" opens "/organization/webhooks" of tenant "acme" in the browser
    Then the page shows the heading "Page not found"
    And the page has no link to "/organization/webhooks"
