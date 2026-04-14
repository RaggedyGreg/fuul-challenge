/**
 * Abstract class used as the injection token for the pricing provider.
 * In NestJS, abstract classes work as injection tokens (unlike interfaces),
 * making it easy to swap the real implementation for a mock without
 * changing any consumer code.
 *
 * To integrate with a real price source (e.g. OpenSea API), create a
 * class that extends this abstract and bind it in PricingModule.
 */
export abstract class PricingProvider {
  abstract getPrice(productCode: string): Promise<number>;
}
