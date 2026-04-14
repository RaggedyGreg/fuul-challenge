import { Injectable, NotFoundException } from '@nestjs/common';
import { PricingProvider } from './pricing-provider.abstract';

/**
 * Simulates fetching live prices from an external marketplace (e.g. OpenSea).
 *
 * In production this class would be replaced by a real HTTP client that calls
 * the marketplace API, applying caching and retry logic as needed.
 * Switching providers requires only a one-line change in PricingModule.
 */
const MOCK_PRICES: Readonly<Record<string, number>> = {
  APE: 75,
  PUNK: 60,
  AZUKI: 30,
  MEEBIT: 4,
};

@Injectable()
export class MockPricingProvider extends PricingProvider {
  async getPrice(productCode: string): Promise<number> {
    const price = MOCK_PRICES[productCode];

    if (price === undefined) {
      throw new NotFoundException(`Price not found for product: ${productCode}`);
    }

    return price;
  }
}
