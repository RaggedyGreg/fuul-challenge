import { DiscountRule } from '../interfaces/discount-rule.interface';

/**
 * Buy 2, get 1 free promotion.
 *
 * For every group of 3 items the customer pays for 2 (1 is free).
 * Remainder items outside a complete group of 3 are charged at full price.
 *
 * Example: 7 items → 2 groups of 3 (pay for 4) + 1 remainder = pay for 5.
 */
export class BuyTwoGetOneFreeRule implements DiscountRule {
  readonly name = 'Buy 2 Get 1 Free';
  readonly applicableProductCodes: ReadonlySet<string> = new Set(['APE', 'AZUKI']);

  calculate(quantity: number, unitPrice: number): number {
    const freeItems = Math.floor(quantity / 3);
    return (quantity - freeItems) * unitPrice;
  }
}
