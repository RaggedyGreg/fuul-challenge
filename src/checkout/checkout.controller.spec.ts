import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { PricingService } from '../pricing/pricing.service';
import { DiscountsService } from '../discounts/discounts.service';
import { DISCOUNT_RULES } from '../discounts/discount-rules.token';
import { BuyTwoGetOneFreeRule } from '../discounts/rules/buy-two-get-one-free.rule';
import { BulkPurchaseRule } from '../discounts/rules/bulk-purchase.rule';
import { PricingProvider } from '../pricing/pricing-provider.abstract';
import { MockPricingProvider } from '../pricing/mock-pricing.provider';

async function buildModule() {
  return Test.createTestingModule({
    controllers: [CheckoutController],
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

describe('CheckoutController', () => {
  let controller: CheckoutController;

  beforeEach(async () => {
    const module = await buildModule();
    controller = module.get<CheckoutController>(CheckoutController);
  });

  describe('createSession', () => {
    it('should return an object with a sessionId string', () => {
      const result = controller.createSession();
      expect(result).toHaveProperty('sessionId');
      expect(typeof result.sessionId).toBe('string');
    });
  });

  describe('scan', () => {
    it('should add an item without throwing', () => {
      const { sessionId } = controller.createSession();
      expect(() => controller.scan(sessionId, { productCode: 'APE' })).not.toThrow();
    });

    it('should throw NotFoundException for an unknown session', () => {
      expect(() => controller.scan('bad-id', { productCode: 'APE' })).toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a scanned item without throwing', () => {
      const { sessionId } = controller.createSession();
      controller.scan(sessionId, { productCode: 'APE' });
      expect(() => controller.remove(sessionId, 'APE')).not.toThrow();
    });

    it('should throw NotFoundException when removing a product not in the cart', () => {
      const { sessionId } = controller.createSession();
      expect(() => controller.remove(sessionId, 'APE')).toThrow(NotFoundException);
    });
  });

  describe('total', () => {
    it('should return the correct total for scanned items', async () => {
      const { sessionId } = controller.createSession();
      controller.scan(sessionId, { productCode: 'APE' });
      controller.scan(sessionId, { productCode: 'PUNK' });
      controller.scan(sessionId, { productCode: 'MEEBIT' });
      const result = await controller.total(sessionId);
      expect(result).toMatchObject({ total: 139, currency: 'ETH' });
    });

    it('should throw NotFoundException for an unknown session', async () => {
      await expect(controller.total('bad-id')).rejects.toThrow(NotFoundException);
    });
  });
});
