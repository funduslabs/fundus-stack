@replica
Feature: Webhook deliveries to tenants leave through the way out of the gateway
  With `platform.wayOut` the platform connects to no URL a tenant entered:
  the delivery goes through `service-gateway`, which decides what it may
  reach. A private address of the customer's network is then accepted, and
  loopback is refused, by its address when the subscription is made and by
  the address a host name resolves to when the gateway connects.

  Background:
    Given an empty database
    And the self-hosted installation with a way out starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                                   |
      | owner        | alice                                       |
    And the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" accepts the invitation of the installation to "acme"
    And a server of a customer at a private address

  Scenario: A delivery to a private address arrives, signed, and the gateway logged the call
    Given "alice" subscribed "{target}/hooks" of tenant "acme" to "platform.webhook_subscription.created" as "hook"
    Then the customer's server receives a signed delivery at "/hooks"
    And the access log of the way out names the host "{targetHost}" and never "/hooks"

  Scenario: The gateway refuses a delivery whose host name resolves to loopback
    Given "alice" subscribed "http://localhost:{targetPort}/named" of tenant "acme" to "platform.webhook_subscription.created" as "named"
    When "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[subscription]={named}" to tenant "acme" until the response value "/data/0/attributes/status" is "dead"
    Then the response value "/data/0/attributes/responseStatus" is "null"
    And the customer's server received no request
