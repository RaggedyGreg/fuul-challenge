/**
 * Core interface for the discount strategy pattern.
 *
 * Each rule is responsible for a single promotion. Adding a new promotion
 * means creating a new class that implements this interface and registering it
 * in DiscountsModule — no existing code needs to change (Open/Closed Principle).
 */
export interface DiscountRule {
  /** Human-readable name used for logging / debugging. */
  readonly name: string;

  /** Set of product codes this rule applies to. */
  readonly applicableProductCodes: ReadonlySet<string>;

  /**
   * Returns the total price for the given quantity after the discount.
   *
   * @param quantity  Number of units in the cart.
   * @param unitPrice Current unit price fetched from the pricing provider.
   */
  calculate(quantity: number, unitPrice: number): number;
}
