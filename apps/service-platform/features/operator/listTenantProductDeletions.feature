Feature: List every pending deletion of a product's data, and remind the operators with links
  `GET /tenant-product-deletions` shows operators, in one call, the data of
  every disabled product of every tenant that waits to be deleted. Once a
  tenant or a product's data has waited for `durations.deletionReminder`,
  every operator gets one mail that lists everything that waits, each item
  with the link to its page of the operators' console, and the link to the
  list of every pending deletion. These scenarios run their own platform on a
  fresh installation with a reminder period of one second.

  @replica @operation:listTenantProductDeletions:200
  Scenario: The disabled products of every tenant are listed in one call, the longest disabled first
    Given a fresh installation
    And the service runs on that installation with the deletion period "30d"
    And "olga" is signed in as an operator
    And "olga" created the tenant "acme"
    And "olga" created the tenant "globex"
    And "olga" enables the product "notes" of tenant "acme"
    And "olga" enables the product "notes" of tenant "globex"
    And "olga" enables the product "wiki" of tenant "globex"
    And "olga" disables the product "notes" of tenant "acme"
    And "olga" disables the product "notes" of tenant "globex"
    When "olga" sends GET "/api/platform/v1/tenant-product-deletions"
    Then the response status is 200
    And the response matches the documented schema
    And the response body contains:
      """
      {
        "data": [
          {
            "type": "tenant-product-deletions",
            "attributes": { "tenantId": "{acme.id}", "tenantName": "acme", "product": "notes", "dataStatus": "kept" },
            "links": { "self": "/api/platform/v1/tenants/{acme.id}/products/notes" }
          },
          {
            "type": "tenant-product-deletions",
            "attributes": { "tenantId": "{globex.id}", "product": "notes", "dataStatus": "kept" }
          }
        ]
      }
      """
    And the response has no value "/data/2"
    When "olga" enables the product "notes" of tenant "acme"
    And "olga" sends GET "/api/platform/v1/tenant-product-deletions?page[size]=1"
    Then the response status is 200
    And the response value "/data/0/attributes/tenantId" is "{globex.id}"
    And the response has no value "/data/1"

  @operation:listTenantProductDeletions:400
  Scenario: A query that does not fit is rejected
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/tenant-product-deletions?page[size]=0"
    Then the response status is 400
    And the response matches the documented schema

  @replica
  Scenario: The reminder links each tenant and each product's data to the operators' console
    Given a fresh installation
    And the service runs on that installation with the deletion period "30d" and reminders every "1s"
    And "olga" is signed in as an operator
    And "olga" created the tenant "acme"
    And "olga" created the tenant "globex"
    And "olga" enables the product "notes" of tenant "acme"
    And "olga" disables the product "notes" of tenant "acme"
    And "olga" sets the status of tenant "globex" to "deletion_due"
    Then "olga" receives a mail with the subject "Waiting to be deleted" that contains "- Organization globex (globex-{scenario})"
    And the mail contains "http://platform.test:"
    And the mail contains "/tenants/{globex.id}"
    And the mail contains "- Product notes of organization acme"
    And the mail contains "/tenants/{acme.id}/products/notes"
    And the mail contains "Every pending deletion: http://platform.test:"

  @operation:listTenantProductDeletions:401
  Scenario: Listing the pending deletions needs an operator session
    When I send GET "/api/platform/v1/tenant-product-deletions"
    Then the response status is 401
    And the response matches the documented schema

  @operation:listTenantProductDeletions:429
  Scenario: Requests per client are limited
    Given "olga" is signed in as an operator
    And "olga" has used up the rate limit
    When "olga" sends GET "/api/platform/v1/tenant-product-deletions"
    Then the response status is 429
    And the response matches the documented schema
