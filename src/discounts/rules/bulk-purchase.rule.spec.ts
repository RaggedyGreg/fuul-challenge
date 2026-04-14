import { BulkPurchaseRule } from './bulk-purchase.rule';

describe('BulkPurchaseRule', () => {
  let rule: BulkPurchaseRule;

  beforeEach(() => {
    rule = new BulkPurchaseRule();
  });

  it('should apply to PUNK and AZUKI only', () => {
    expect(rule.applicableProductCodes.has('PUNK')).toBe(true);
    expect(rule.applicableProductCodes.has('AZUKI')).toBe(true);
    expect(rule.applicableProductCodes.has('APE')).toBe(false);
    expect(rule.applicableProductCodes.has('MEEBIT')).toBe(false);
  });

  it('should charge full price for 1 item', () => {
    expect(rule.calculate(1, 60)).toBe(60);
  });

  it('should charge full price for 2 items (below threshold)', () => {
    expect(rule.calculate(2, 60)).toBe(120);
  });

  it('should apply 20% discount at exactly 3 items (3 × 48 = 144)', () => {
    expect(rule.calculate(3, 60)).toBe(144);
  });

  it('should apply 20% discount for 4 items (4 × 48 = 192)', () => {
    expect(rule.calculate(4, 60)).toBe(192);
  });
});
