Feature: Start against empty infrastructure
  At start the service migrates its schema `platform` as the owner role
  (forward only, under an advisory lock, so replicas that start together
  apply each migration once), grants the application role its rights and
  writes the base SpiceDB schema. It is ready once both are done.

  Scenario: Every migration is dated after the one before it
    Then every migration is dated after the one before it

  @replica
  Scenario: Replicas that start together on an empty database migrate it and become ready
    Given a fresh installation
    When 3 replicas of the service start on that database at the same time
    Then every replica becomes ready

  @replica
  Scenario Outline: A configuration with the removed setting <setting> stops the start with a message
    When the service is started with the setting "<setting>" set to "x"
    Then the service did not start
    And its log says "Invalid configuration"
    And its log says "<message>"

    Examples:
      | setting                          | message                                                      |
      | platform.licensing               | platform.licensing is gone                                   |
      | platform.durations.licenseSweep  | platform.durations.licenseSweep is gone                      |
      | platform.products.0.plans        | plans are gone                                               |
      | platform.products.0.defaultPlan  | defaultPlan is gone                                          |
      | platform.products.0.webhooks     | products[].webhooks is gone                                  |
      | platform.tenancy                 | platform.tenancy is gone                                     |
      | platform.baseUrl                 | platform.baseUrl is gone                                     |
      | platform.signingKeys             | platform.signingKeys is gone                                 |
      | platform.mfa.encryptionKeys      | platform.mfa.encryptionKeys is gone                          |
      | platform.webhooks.encryptionKeys | platform.webhooks.encryptionKeys is gone                     |
      | platform.webhooks.allowedPrivateAddresses | platform.webhooks.allowedPrivateAddresses is gone |
      | platform.oauth.jwksUri.allowedPrivateAddresses | platform.oauth.jwksUri.allowedPrivateAddresses is gone |

  @replica
  Scenario: A configuration without the way out of the gateway stops the start with a message
    The platform connects to no URL a tenant entered, so it does not run
    without `platform.wayOut` (policy § 9.5 (6)).

    When the service is started without the setting "platform.wayOut"
    Then the service did not start
    And its log says "Invalid configuration"
    And its log says "platform.wayOut"
