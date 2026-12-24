Feature: The platform refuses its own features in a demo
  An operation of the platform asks for a feature by its name in the
  transaction of its change (`assertFeature`), as a product asks the platform.
  This scenario asks for one of them in a transaction of its own; the
  operations are in `features/demos/ownSystemsOff.feature`.

  @replica
  Scenario: A feature is off in a demo once its filling has ended, and nowhere else
    Given the platform has a service for demos
    And an organization "customer" with the owner "alice"
    And a demo "tryout" that ends at "2099-01-01T00:00:00.000Z"
    And the service for demos created the demo "acme" with the invented owner "ida"
    Then the platform allows the feature "add_webhooks" in "customer"
    And the platform allows the feature "add_webhooks" in "acme"
    And the platform refuses the feature "add_webhooks" in "tryout" with "feature_off_in_demo"
    Given the service for demos ended the filling of "acme"
    Then the platform refuses the feature "add_webhooks" in "acme" with "feature_off_in_demo"
    And the platform refuses the feature "add_webhooks" with "demo_mode_unknown" when the tenant's row is missing
