Feature: List the products offered to the organization
  Every product configured in fundus.config.yaml is offered to every
  organization. The registry reads each product's manifest: `available`
  when it fits, `incompatible` when it is invalid (unknown members
  included), malformed, larger than 256 KiB, needs another platform version, claims
  an event prefix another product holds or its SpiceDB fragment breaks
  the isolation rules (every permission ends with `& tenant->member`),
  `unreachable` when it cannot be read or redirects. Members see the
  products, with their licenses on request.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: A member lists every configured product by name
    When "bob" sends GET "/api/platform/v1/organization/products" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "bulky,copycat,garbled,legacy,moved,notes,offline,ungated,wiki,wonky" in this order
    And the response value "/data/5/attributes/name" is "Notes"
    And the response value "/data/5/attributes/description" is "Shared notebooks."
    And the response value "/data/5/attributes/version" is "1.4.0"
    And the response value "/data/5/attributes/status" is "available"
    And the response value "/data/5/attributes/oauthResource" is "true"
    And the response value "/data/5/attributes/defaultPlan" is "team"
    And the response value "/data/5/attributes/plans/0/trialDays" is "14"
    And the response value "/data/5/relationships/license/data" is "null"
    And the response has no value "/data/5/attributes/manifestUrl"
    And the response value "/data/8/attributes/status" is "available"
    And the response value "/data/0/attributes/status" is "incompatible"
    And the response value "/data/1/attributes/name" is "copycat"
    And the response value "/data/1/attributes/status" is "incompatible"
    And the response value "/data/2/attributes/status" is "incompatible"
    And the response value "/data/3/attributes/status" is "incompatible"
    And the response value "/data/4/attributes/status" is "unreachable"
    And the response value "/data/6/attributes/name" is "offline"
    And the response value "/data/6/attributes/status" is "unreachable"
    And the response value "/data/7/attributes/status" is "incompatible"
    And the response value "/data/9/attributes/status" is "incompatible"
    And the response matches the documented schema

  Scenario: Licensed and usable products are filtered, with their licenses
    Given "alice" acquired "notes" in "acme"
    And "alice" acquired "wiki" in "acme"
    And "alice" gave the permission "wiki.use" to "bob" in "acme"
    When "bob" sends GET "/api/platform/v1/organization/products?filter[licensed]=true&include=license" to tenant "acme"
    Then the response lists the resources "notes,wiki" in this order
    And the response value "/data/0/relationships/license/data/id" is "{notes.license}"
    And the response value "/included/0/id" is "{notes.license}"
    And the response matches the documented schema
    When "bob" sends GET "/api/platform/v1/organization/products?filter[licensed]=false" to tenant "acme"
    Then the response lists the resources "bulky,copycat,garbled,legacy,moved,offline,ungated,wonky" in this order
    When "bob" sends GET "/api/platform/v1/organization/products?filter[usable]=true" to tenant "acme"
    Then the response lists the resources "wiki" in this order
    When "alice" sends GET "/api/platform/v1/organization/products?filter[usable]=true" to tenant "acme"
    Then the response lists the resources "notes,wiki" in this order
    When "bob" sends GET "/api/platform/v1/organization/products?filter[usable]=false" to tenant "acme"
    Then the response lists the resources "bulky,copycat,garbled,legacy,moved,notes,offline,ungated,wonky" in this order

  Scenario: The products are paged with cursors and sorted
    When "bob" sends GET "/api/platform/v1/organization/products?page[size]=3&sort=-name&fields[products]=name" to tenant "acme"
    Then the response lists the resources "wonky,wiki,ungated" in this order
    And the response has no value "/data/0/attributes/status"
    And I remember the response value "/links/next" as "next"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "offline,notes,moved" in this order

  Scenario: Only declared relationships can be included
    When "bob" sends GET "/api/platform/v1/organization/products?include=plans" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "include"
    And the response matches the documented schema

  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/products" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/products" to tenant "acme"
    Then the response status is 429
