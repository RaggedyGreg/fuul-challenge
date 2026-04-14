/**
 * NestJS injection token for the array of DiscountRule instances.
 * Using a Symbol prevents accidental collisions with other providers.
 */
export const DISCOUNT_RULES = Symbol('DISCOUNT_RULES');
