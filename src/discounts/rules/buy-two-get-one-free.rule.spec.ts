import { BuyTwoGetOneFreeRule } from './buy-two-get-one-free.rule';

describe('BuyTwoGetOneFreeRule', () => {
  let rule: BuyTwoGetOneFreeRule;

  beforeEach(() => {
    rule = new BuyTwoGetOneFreeRule();
  });

  it('should apply to APE and AZUKI only', () => {
    expect(rule.applicableProductCodes.has('APE')).toBe(true);
    expect(rule.applicableProductCodes.has('AZUKI')).toBe(true);
    expect(rule.applicableProductCodes.has('PUNK')).toBe(false);
    expect(rule.applicableProductCodes.has('MEEBIT')).toBe(false);
  });

  it('should charge full price for 1 item', () => {
    expect(rule.calculate(1, 75)).toBe(75);
  });

  it('should charge full price for 2 items (no complete group of 3 yet)', () => {
    expect(rule.calculate(2, 75)).toBe(150);
  });

  it('should give 1 free for 3 items (2 × 75 = 150)', () => {
    expect(rule.calculate(3, 75)).toBe(150);
  });

  it('should charge full for 4 items (1 complete group → 1 free, 3 paid)', () => {
    expect(rule.calculate(4, 75)).toBe(225);
  });

  it('should give 2 free for 6 items (2 complete groups → 4 paid)', () => {
    expect(rule.calculate(6, 75)).toBe(300);
  });
});
