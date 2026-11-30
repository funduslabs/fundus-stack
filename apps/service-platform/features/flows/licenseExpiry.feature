Feature: Licenses expire when their trial or term ends
  When a trial or fixed term ends, the platform expires the license on its
  own: `license.expired` with `dataRetainedUntil`, and the tenant loses
  the product's access in SpiceDB while assignments stay. Once
  `dataRetainedUntil` passes (`licensing.dataRetentionDays`, zero in the
  test configuration), `license.data_purge_due` tells the product it may
  delete the tenant's data.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" subscribed the webhook receiver of tenant "acme" to "license.expired,license.data_purge_due"

  Scenario: A trial that ends expires and its data purge becomes due
    Given I remember the time in 3 seconds as "trialEnd"
    And the request body is:
      """
      { "data": { "type": "licenses", "attributes": { "trialEndsAt": "{trialEnd}" }, "relationships": { "product": { "data": { "type": "products", "id": "wiki" } } } } }
      """
    And "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    And I remember the response value "/data/id" as "wiki.license"
    And "alice" gave the permission "wiki.use" to "bob" in "acme"
    Then the webhook receiver receives a delivery of "license.expired" whose "/data/licenseId" is "{wiki.license}"
    And the webhook receiver receives a delivery of "license.data_purge_due" whose "/data/licenseId" is "{wiki.license}"
    And SpiceDB has no relationship "tenant:{acme.id}#licensed_wiki@product:wiki"
    And SpiceDB has the relationship "tenant:{acme.id}#assigned_wiki_use@user:{bob.id}"
    When "alice" sends GET "/api/platform/v1/organization/licenses/{wiki.license}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "expired"
    And the response value "/data/attributes/expiredAt" matches "^20"
    And the response value "/data/attributes/dataRetainedUntil" matches "^20"
    When "bob" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 403
    And the response is the error "product_not_licensed"

  Scenario: A fixed term that ends expires the license
    Given I remember the time in 3 seconds as "termEnd"
    And the request body is:
      """
      { "data": { "type": "licenses", "attributes": { "endsAt": "{termEnd}" }, "relationships": { "product": { "data": { "type": "products", "id": "notes" } } } } }
      """
    And "olga" sends POST "/api/platform/v1/tenants/{acme.id}/licenses"
    And I remember the response value "/data/id" as "notes.license"
    Then the webhook receiver receives a delivery of "license.expired" whose "/data/licenseId" is "{notes.license}"
    And SpiceDB has no relationship "tenant:{acme.id}#licensed_notes@product:notes"
