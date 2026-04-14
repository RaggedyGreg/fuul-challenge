import { Module } from '@nestjs/common';
import { DiscountsService } from './discounts.service';
import { DISCOUNT_RULES } from './discount-rules.token';
import { DiscountRule } from './interfaces/discount-rule.interface';
import { BuyTwoGetOneFreeRule } from './rules/buy-two-get-one-free.rule';
import { BulkPurchaseRule } from './rules/bulk-purchase.rule';

@Module({
  providers: [
    DiscountsService,
    {
      provide: DISCOUNT_RULES,
      // Register all active discount rules here. Adding a new promotion is as
      // simple as instantiating a new DiscountRule implementor in this array.
      useFactory: (): DiscountRule[] => [new BuyTwoGetOneFreeRule(), new BulkPurchaseRule()],
    },
  ],
  exports: [DiscountsService],
})
export class DiscountsModule {}
