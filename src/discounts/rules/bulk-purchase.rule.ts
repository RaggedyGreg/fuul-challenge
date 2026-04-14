import { DiscountRule } from '../interfaces/discount-rule.interface';

const BULK_THRESHOLD = 3;
const BULK_DISCOUNT_RATE = 0.2; // 20 % off

/**
 * Bulk purchase discount.
 *
 * Buying 3 or more of an eligible product reduces the unit price by 20 %.
 * The discounted rate applies to every item in the order, not just the extras.
 *
 * Example: 4 PUNK @ 60 ETH → 4 × 48 ETH = 192 ETH.
 */
export class BulkPurchaseRule implements DiscountRule {
  readonly name = 'Bulk Purchase (20 % off at 3+)';
  readonly applicableProductCodes: ReadonlySet<string> = new Set(['PUNK', 'AZUKI']);

  calculate(quantity: number, unitPrice: number): number {
    if (quantity < BULK_THRESHOLD) {
      return quantity * unitPrice;
    }
    return quantity * unitPrice * (1 - BULK_DISCOUNT_RATE);
  }
}
