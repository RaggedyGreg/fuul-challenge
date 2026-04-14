import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { PricingService } from '../pricing/pricing.service';
import { PricingProvider } from '../pricing/pricing-provider.abstract';
import { MockPricingProvider } from '../pricing/mock-pricing.provider';

async function buildModule() {
  return Test.createTestingModule({
    providers: [
      ProductsService,
      PricingService,
      { provide: PricingProvider, useClass: MockPricingProvider },
    ],
  }).compile();
}

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(async () => {
    const module = await buildModule();
    service = module.get<ProductsService>(ProductsService);
  });

  describe('findAll', () => {
    it('should return all 4 products with prices and currency', async () => {
      const products = await service.findAll();
      expect(products).toHaveLength(4);
      expect(products.map((p) => p.code)).toEqual(['APE', 'PUNK', 'AZUKI', 'MEEBIT']);
      for (const product of products) {
        expect(product.currency).toBe('ETH');
        expect(product.price).toBeGreaterThan(0);
        expect(product.name).toBeDefined();
      }
    });
  });

  describe('findOne', () => {
    it('should return the product with the correct price for a valid code', async () => {
      const product = await service.findOne('APE');
      expect(product).not.toBeNull();
      expect(product!.code).toBe('APE');
      expect(product!.name).toBe('Bored Apes');
      expect(product!.price).toBe(75);
      expect(product!.currency).toBe('ETH');
    });

    it('should be case-insensitive', async () => {
      const product = await service.findOne('ape');
      expect(product).not.toBeNull();
      expect(product!.code).toBe('APE');
    });

    it('should return null for an unknown product code', async () => {
      const product = await service.findOne('UNKNOWN');
      expect(product).toBeNull();
    });
  });
});

describe('ProductsController', () => {
  let controller: ProductsController;

  beforeEach(async () => {
    const mod = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        ProductsService,
        PricingService,
        { provide: PricingProvider, useClass: MockPricingProvider },
      ],
    }).compile();
    controller = mod.get(ProductsController);
  });

  describe('findAll', () => {
    it('should delegate to ProductsService.findAll', async () => {
      const result = await controller.findAll();
      expect(result).toHaveLength(4);
    });
  });

  describe('findOne', () => {
    it('should return a product for a valid code', async () => {
      const result = await controller.findOne('PUNK');
      expect(result).toMatchObject({ code: 'PUNK', price: 60 });
    });

    it('should throw NotFoundException for an unknown code', async () => {
      await expect(controller.findOne('UNKNOWN')).rejects.toThrow(NotFoundException);
    });
  });
});
