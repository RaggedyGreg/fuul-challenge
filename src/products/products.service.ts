import { Injectable } from '@nestjs/common';
import { PricingService } from '../pricing/pricing.service';

const PRODUCT_CODES = ['APE', 'PUNK', 'AZUKI', 'MEEBIT'] as const;
type ProductCode = (typeof PRODUCT_CODES)[number];

const PRODUCT_NAMES: Record<ProductCode, string> = {
  APE: 'Bored Apes',
  PUNK: 'Crypto Punks',
  AZUKI: 'Azuki',
  MEEBIT: 'Meebits',
};

export interface Product {
  code: string;
  name: string;
  price: number;
  currency: string;
}

@Injectable()
export class ProductsService {
  constructor(private readonly pricingService: PricingService) {}

  async findAll(): Promise<Product[]> {
    const prices = await this.pricingService.getPrices([...PRODUCT_CODES]);
    return PRODUCT_CODES.map((code) => ({
      code,
      name: PRODUCT_NAMES[code],
      price: prices.get(code) ?? 0,
      currency: 'ETH',
    }));
  }

  async findOne(code: string): Promise<Product | null> {
    const upper = code.toUpperCase() as ProductCode;
    if (!(PRODUCT_CODES as readonly string[]).includes(upper)) return null;
    const price = await this.pricingService.getPrice(upper);
    return { code: upper, name: PRODUCT_NAMES[upper], price, currency: 'ETH' };
  }
}
