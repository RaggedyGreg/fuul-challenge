import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { PricingProvider } from './pricing-provider.abstract';
import { MockPricingProvider } from './mock-pricing.provider';

async function buildModule() {
  return Test.createTestingModule({
    providers: [PricingService, { provide: PricingProvider, useClass: MockPricingProvider }],
  }).compile();
}

describe('PricingService', () => {
  let service: PricingService;

  beforeEach(async () => {
    const module = await buildModule();
    service = module.get<PricingService>(PricingService);
  });

  describe('getPrice', () => {
    it('should return the price for a known product', async () => {
      expect(await service.getPrice('APE')).toBe(75);
    });

    it('should throw NotFoundException for an unknown product', async () => {
      await expect(service.getPrice('UNKNOWN')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getPrices', () => {
    it('should return a map with prices for all requested products', async () => {
      const prices = await service.getPrices(['APE', 'PUNK', 'AZUKI', 'MEEBIT']);
      expect(prices.get('APE')).toBe(75);
      expect(prices.get('PUNK')).toBe(60);
      expect(prices.get('AZUKI')).toBe(30);
      expect(prices.get('MEEBIT')).toBe(4);
    });

    it('should deduplicate product codes before fetching', async () => {
      const prices = await service.getPrices(['APE', 'APE', 'APE']);
      expect(prices.size).toBe(1);
      expect(prices.get('APE')).toBe(75);
    });

    it('should return an empty map for an empty input', async () => {
      const prices = await service.getPrices([]);
      expect(prices.size).toBe(0);
    });
  });
});
