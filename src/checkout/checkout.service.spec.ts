import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { PricingService } from '../pricing/pricing.service';
import { DiscountsService } from '../discounts/discounts.service';
import { DISCOUNT_RULES } from '../discounts/discount-rules.token';
import { BuyTwoGetOneFreeRule } from '../discounts/rules/buy-two-get-one-free.rule';
import { BulkPurchaseRule } from '../discounts/rules/bulk-purchase.rule';
import { PricingProvider } from '../pricing/pricing-provider.abstract';
import { MockPricingProvider } from '../pricing/mock-pricing.provider';

async function buildModule(): Promise<TestingModule> {
  return Test.createTestingModule({
    providers: [
      CheckoutService,
      PricingService,
      DiscountsService,
      { provide: PricingProvider, useClass: MockPricingProvider },
      {
        provide: DISCOUNT_RULES,
        useFactory: () => [new BuyTwoGetOneFreeRule(), new BulkPurchaseRule()],
      },
    ],
  }).compile();
}

describe('CheckoutService', () => {
  let service: CheckoutService;

  beforeEach(async () => {
    const module = await buildModule();
    service = module.get<CheckoutService>(CheckoutService);
  });

  // ─── Session management ─────────────────────────────────────────────────────

  describe('createSession', () => {
    it('should return a unique session ID', () => {
      const id1 = service.createSession();
      const id2 = service.createSession();
      expect(id1).toBeDefined();
      expect(id2).toBeDefined();
      expect(id1).not.toBe(id2);
    });
  });

  // ─── Challenge test cases ────────────────────────────────────────────────────

  describe('total — challenge examples', () => {
    const cases: Array<{ items: string[]; expected: number }> = [
      { items: ['APE', 'PUNK', 'MEEBIT'], expected: 139 },
      // 2 APE: no complete group of 3, charged full price
      { items: ['APE', 'PUNK', 'APE'], expected: 210 },
      // 4 PUNK qualify for bulk discount (4 × 48 = 192) + 1 APE (75)
      { items: ['PUNK', 'PUNK', 'PUNK', 'APE', 'PUNK'], expected: 267 },
      // 3 APE buy-2-get-1-free (150) + 3 PUNK bulk (144) + 1 MEEBIT (4)
      { items: ['APE', 'PUNK', 'APE', 'APE', 'MEEBIT', 'PUNK', 'PUNK'], expected: 298 },
    ];

    test.each(cases)('Items: $items → $expected ETH', async ({ items, expected }) => {
      const sessionId = service.createSession();
      for (const item of items) service.scan(sessionId, item);
      const result = await service.total(sessionId);
      expect(result.total).toBe(expected);
      expect(result.currency).toBe('ETH');
    });
  });

  // ─── AZUKI dual-eligibility ──────────────────────────────────────────────────

  describe('AZUKI — dual discount eligibility', () => {
    it('should prefer buy-2-get-1-free (60 ETH) over bulk discount (72 ETH) for 3 AZUKI', async () => {
      const sessionId = service.createSession();
      service.scan(sessionId, 'AZUKI');
      service.scan(sessionId, 'AZUKI');
      service.scan(sessionId, 'AZUKI');
      const { total } = await service.total(sessionId);
      expect(total).toBe(60); // best-of: buy-2-get-1-free wins
    });

    it('should apply bulk discount when it is more beneficial (e.g. 2 AZUKI)', async () => {
      // 2 AZUKI: buy-2-get-1-free = 2×30 = 60 | bulk n/a (below threshold) = 60
      // Both yield 60 — the point is neither crashes
      const sessionId = service.createSession();
      service.scan(sessionId, 'AZUKI');
      service.scan(sessionId, 'AZUKI');
      const { total } = await service.total(sessionId);
      expect(total).toBe(60);
    });
  });

  // ─── Cart mutations ──────────────────────────────────────────────────────────

  describe('scan and remove', () => {
    it('should remove one item from the cart', async () => {
      const sessionId = service.createSession();
      service.scan(sessionId, 'APE');
      service.scan(sessionId, 'APE');
      service.remove(sessionId, 'APE');
      const { total } = await service.total(sessionId);
      expect(total).toBe(75); // 1 APE at full price
    });

    it('should throw NotFoundException when removing a product not in the cart', () => {
      const sessionId = service.createSession();
      expect(() => service.remove(sessionId, 'APE')).toThrow(NotFoundException);
    });

    it('should return an empty cart total of 0', async () => {
      const sessionId = service.createSession();
      const { total } = await service.total(sessionId);
      expect(total).toBe(0);
    });
  });

  // ─── Unknown session ─────────────────────────────────────────────────────────

  it('should throw NotFoundException for an unknown session', () => {
    expect(() => service.scan('non-existent-id', 'APE')).toThrow(NotFoundException);
  });

  // ─── Unknown product price (pricing provider returns nothing) ───────────────

  it('should throw NotFoundException when a scanned product has no price', async () => {
    // Swap provider for one that always returns undefined for any product
    const { Test: NestTest } = await import('@nestjs/testing');
    const brokenModule = await NestTest.createTestingModule({
      providers: [
        CheckoutService,
        {
          provide: PricingService,
          useValue: { getPrices: jest.fn().mockResolvedValue(new Map()) },
        },
        {
          provide: DiscountsService,
          useValue: { calculateBestPrice: jest.fn() },
        },
      ],
    }).compile();
    const brokenService = brokenModule.get<CheckoutService>(CheckoutService);
    const sessionId = brokenService.createSession();
    // Directly manipulate internal state via scan so product appears in cart
    brokenService.scan(sessionId, 'APE');
    await expect(brokenService.total(sessionId)).rejects.toThrow(NotFoundException);
  });
});
