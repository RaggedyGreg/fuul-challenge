import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Cart } from './entities/cart.entity';
import { PricingService } from '../pricing/pricing.service';
import { DiscountsService } from '../discounts/discounts.service';

export interface CheckoutTotal {
  sessionId: string;
  items: ReadonlyArray<string>;
  total: number;
  currency: string;
}

@Injectable()
export class CheckoutService {
  /** Sessions are kept in memory. For a distributed deployment this Map could
   *  be replaced with a Redis-backed session store without changing the API. */
  private readonly sessions = new Map<string, Cart>();

  constructor(
    private readonly pricingService: PricingService,
    private readonly discountsService: DiscountsService,
  ) {}

  createSession(): string {
    const sessionId = uuidv4();
    this.sessions.set(sessionId, new Cart(sessionId));
    return sessionId;
  }

  scan(sessionId: string, productCode: string): void {
    const cart = this.getCart(sessionId);
    cart.scan(productCode.toUpperCase());
  }

  remove(sessionId: string, productCode: string): void {
    const cart = this.getCart(sessionId);
    cart.remove(productCode.toUpperCase());
  }

  async total(sessionId: string): Promise<CheckoutTotal> {
    const cart = this.getCart(sessionId);
    const itemCounts = cart.getItemCounts();

    const prices = await this.pricingService.getPrices([...itemCounts.keys()]);

    let total = 0;
    for (const [productCode, quantity] of itemCounts) {
      const unitPrice = prices.get(productCode);
      if (unitPrice === undefined) {
        throw new NotFoundException(`Price not available for product: ${productCode}`);
      }
      total += this.discountsService.calculateBestPrice(productCode, quantity, unitPrice);
    }

    return {
      sessionId,
      items: cart.getItems(),
      total,
      currency: 'ETH',
    };
  }

  private getCart(sessionId: string): Cart {
    const cart = this.sessions.get(sessionId);
    if (!cart) {
      throw new NotFoundException(`Checkout session "${sessionId}" not found`);
    }
    return cart;
  }
}
