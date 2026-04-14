import { Injectable } from '@nestjs/common';
import { PricingProvider } from './pricing-provider.abstract';

@Injectable()
export class PricingService {
  constructor(private readonly provider: PricingProvider) {}

  getPrice(productCode: string): Promise<number> {
    return this.provider.getPrice(productCode);
  }

  async getPrices(productCodes: string[]): Promise<Map<string, number>> {
    const uniqueCodes = [...new Set(productCodes)];
    const entries = await Promise.all(
      uniqueCodes.map(async (code) => [code, await this.provider.getPrice(code)] as const),
    );
    return new Map(entries);
  }
}
