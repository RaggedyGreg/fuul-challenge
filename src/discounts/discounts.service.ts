import { Inject, Injectable } from '@nestjs/common';
import { DiscountRule } from './interfaces/discount-rule.interface';
import { DISCOUNT_RULES } from './discount-rules.token';

@Injectable()
export class DiscountsService {
  constructor(@Inject(DISCOUNT_RULES) private readonly rules: DiscountRule[]) {}

  /**
   * Returns the lowest possible price for a product line by evaluating every
   * applicable discount rule and selecting the most beneficial one.
   *
   * If no rule applies the customer pays the full list price.
   * If multiple rules apply (e.g. AZUKI) the one that yields the lowest total
   * wins — this favours the customer and keeps the logic predictable.
   * See NOTES.md for the full rationale.
   */
  calculateBestPrice(productCode: string, quantity: number, unitPrice: number): number {
    const applicable = this.rules.filter((r) => r.applicableProductCodes.has(productCode));

    if (applicable.length === 0) {
      return quantity * unitPrice;
    }

    const prices = applicable.map((r) => r.calculate(quantity, unitPrice));
    return Math.min(...prices);
  }
}
