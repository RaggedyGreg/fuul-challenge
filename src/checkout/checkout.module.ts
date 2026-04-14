import { Module } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { CheckoutController } from './checkout.controller';
import { PricingModule } from '../pricing/pricing.module';
import { DiscountsModule } from '../discounts/discounts.module';

@Module({
  imports: [PricingModule, DiscountsModule],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class CheckoutModule {}
