import { describe, expect, it } from 'vitest';
import {
  addPaise,
  applyBasisPoints,
  multiplyRateByMilliQty,
  paiseToRupeeString,
  rupeeStringToPaise,
  subtractPaise,
  validateBalancedJournalLines,
} from '../src/utils/money';

describe('integer-paise money helpers', () => {
  it('converts rupee strings to paise without float error', () => {
    expect(rupeeStringToPaise('10.29')).toBe(1029);
    expect(rupeeStringToPaise('184500.5')).toBe(18450050);
    expect(rupeeStringToPaise('0')).toBe(0);
    expect(rupeeStringToPaise('-42.15')).toBe(-4215);
    expect(() => rupeeStringToPaise('10.123')).toThrow();
  });

  it('formats paise back to rupee strings accurately', () => {
    expect(paiseToRupeeString(1029)).toBe('10.29');
    expect(paiseToRupeeString(5)).toBe('0.05');
    expect(paiseToRupeeString(-500)).toBe('-5.00');
  });

  it('adds, subtracts, multiplies milli-quantities, and applies basis points', () => {
    expect(addPaise(100, 200, 55)).toBe(355);
    expect(subtractPaise(1000, 250)).toBe(750);
    // 2.5 MT at ₹55,000.00/MT = ₹1,37,500.00
    expect(multiplyRateByMilliQty(5_500_000, 2500)).toBe(13_750_000);
    // 18% GST on ₹1,000.00
    expect(applyBasisPoints(100_000, 1800)).toBe(18_000);
  });

  it('rejects non-integer paise inputs', () => {
    expect(() => addPaise(10.5, 5)).toThrow();
  });

  it('enforces balanced double-entry journal lines', () => {
    expect(
      validateBalancedJournalLines([
        { debitPaise: 100_000, creditPaise: 0 },
        { debitPaise: 0, creditPaise: 100_000 },
      ]),
    ).toEqual({ balanced: true, totalDebitPaise: 100_000, totalCreditPaise: 100_000 });

    expect(
      validateBalancedJournalLines([
        { debitPaise: 100_000, creditPaise: 0 },
        { debitPaise: 0, creditPaise: 99_999 },
      ]).balanced,
    ).toBe(false);

    expect(() =>
      validateBalancedJournalLines([{ debitPaise: 100, creditPaise: 100 }]),
    ).toThrow();
  });
});
