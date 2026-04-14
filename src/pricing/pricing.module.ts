import { Module } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { PricingProvider } from './pricing-provider.abstract';
import { MockPricingProvider } from './mock-pricing.provider';

@Module({
  providers: [
    PricingService,
    {
      provide: PricingProvider,
      // Swap MockPricingProvider with a real provider (e.g. OpenSeaPricingProvider)
      // here without touching any consumer module.
      useClass: MockPricingProvider,
    },
  ],
  exports: [PricingService],
})
export class PricingModule {}
