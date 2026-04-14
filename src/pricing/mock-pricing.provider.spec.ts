import { NotFoundException } from '@nestjs/common';
import { MockPricingProvider } from './mock-pricing.provider';

describe('MockPricingProvider', () => {
  let provider: MockPricingProvider;

  beforeEach(() => {
    provider = new MockPricingProvider();
  });

  it.each([
    ['APE', 75],
    ['PUNK', 60],
    ['AZUKI', 30],
    ['MEEBIT', 4],
  ])('should return %s ETH for %s', async (code, expected) => {
    expect(await provider.getPrice(code)).toBe(expected);
  });

  it('should throw NotFoundException for an unknown product code', async () => {
    await expect(provider.getPrice('UNKNOWN')).rejects.toThrow(NotFoundException);
  });
});
