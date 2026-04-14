import { NotFoundException } from '@nestjs/common';

/**
 * Represents the in-memory shopping cart for a single checkout session.
 * Kept as a plain class (no NestJS decorators) for easy unit testing.
 */
export class Cart {
  private readonly items: string[] = [];

  constructor(readonly sessionId: string) {}

  scan(productCode: string): void {
    this.items.push(productCode);
  }

  /**
   * Removes the most-recently added occurrence of the given product code.
   * Throws NotFoundException if the product is not in the cart.
   */
  remove(productCode: string): void {
    const index = this.items.lastIndexOf(productCode);
    if (index === -1) {
      throw new NotFoundException(`Product "${productCode}" is not in the cart`);
    }
    this.items.splice(index, 1);
  }

  getItems(): ReadonlyArray<string> {
    return [...this.items];
  }

  /** Returns a map of { productCode → quantity }. */
  getItemCounts(): Map<string, number> {
    return this.items.reduce((counts, code) => {
      counts.set(code, (counts.get(code) ?? 0) + 1);
      return counts;
    }, new Map<string, number>());
  }
}
