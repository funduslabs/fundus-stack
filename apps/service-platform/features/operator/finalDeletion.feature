@replica
Feature: A final deletion that has started, reached through the API
  The final deletion of a tenant, or of the data of a disabled product,
  can start once `durations.deletionPeriod` has passed since the mark or
  the disabling (30 days by default). These scenarios run their own platform
  on a fresh installation with a period of one second, so the API alone
  reaches the state in which services confirm the deletion.

  Background:
    Given a fresh installation
    And the service runs on that installation with the deletion period "1s"
    And "olga" is signed in as an operator
    And "olga" created the tenant "acme"

  @operation:getDeletionConfirmation:200 @operation:createDeletionConfirmation:201 @operation:createDeletionConfirmation:422 @operation:createDeletionConfirmation:200
  @event:platform.tenant.purge_due
  Scenario: A service confirms the final deletion of a tenant once, and a repeated confirmation answers the first
    Given "olga" sets the status of tenant "acme" to "deletion_due"
    And 1500 milliseconds pass
    When "olga" sets the status of tenant "acme" to "being_deleted"
    Then the response status is 200
    And the response value "/data/attributes/status" is "being_deleted"
    And the internal subscriber "wiki" receives a signed delivery of "platform.tenant.purge_due" whose "/tenantId" is "{acme.id}"
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.tenant.purge_due" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/confirmedAt" is "null"
    Given the request header "Idempotency-Key" is "confirm-{scenario}"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And I remember the response value "/data/id" as "confirmationId"
    Given the request header "Idempotency-Key" is "confirm-{scenario}"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } }, "meta": {} }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 422
    And the response matches the documented schema
    Given the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{confirmationId}"
    And the response matches the documented schema

  @event:platform.product.purge_due
  Scenario: The final deletion of a disabled product's data tells the product, which then confirms it
    Given "olga" enables the product "notes" of tenant "acme"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    And the response status is 201
    And I remember the response value "/data/id" as "authority"
    And "olga" disables the product "notes" of tenant "acme"
    And 1500 milliseconds pass
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 200
    And the response value "/data/attributes/dataStatus" is "being_deleted"
    And the internal subscriber "wiki" receives a signed delivery of "platform.product.purge_due" whose "/tenantId" is "{acme.id}"
    And the internal subscriber delivery value "/data/productId" is "notes"
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/confirmedAt" is "null"
    Given the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.product.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/eventType" is "platform.product.purge_due"
    # What the platform stores for the product goes with its data, such as the certificate authorities it registered.
    And "notes" sends GET "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme" until the response value "/errors/0/code" is "not_found"
