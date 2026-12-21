/**
 * Integer-paise monetary helpers (DATABASE.md §1 & AGENTS.md §6).
 * All monetary amounts in MongoDB and server calculations MUST be stored as safe integers in paise
 * (1 INR = 100 paise). Never perform binary floating-point arithmetic on money.
 */

export type Paise = number;

export function assertSafePaise(value: number, label = 'amount'): Paise {
  if (!Number.isInteger(value) || !Number.isSafeInteger(value)) {
    throw new Error(`Invalid monetary integer (${label}): ${value}. Use integer paise.`);
  }
  return value;
}

/** Converts a decimal rupee string (e.g. "1234.50") to integer paise without float math. */
export function rupeeStringToPaise(input: string): Paise {
  const trimmed = input.trim();
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid rupee amount format: "${input}". Expected up to 2 decimal places.`);
  }
  const sign = match[1] === '-' ? -1 : 1;
  const rupees = BigInt(match[2]);
  const paisePart = BigInt((match[3] ?? '').padEnd(2, '0'));
  const total = BigInt(sign) * (rupees * 100n + paisePart);
  const asNum = Number(total);
  return assertSafePaise(asNum, 'rupeeStringToPaise');
}

export function paiseToRupeeString(paise: Paise): string {
  assertSafePaise(paise, 'paiseToRupeeString');
  const negative = paise < 0;
  const abs = Math.abs(paise);
  const rupees = Math.floor(abs / 100);
  const remainder = abs % 100;
  return `${negative ? '-' : ''}${rupees}.${String(remainder).padStart(2, '0')}`;
}

export function addPaise(...values: Paise[]): Paise {
  let sum = 0;
  for (const v of values) {
    sum += assertSafePaise(v, 'addPaise');
  }
  return assertSafePaise(sum, 'addPaise result');
}

export function subtractPaise(a: Paise, b: Paise): Paise {
  return assertSafePaise(assertSafePaise(a, 'minuend') - assertSafePaise(b, 'subtrahend'), 'subtractPaise');
}

/**
 * Applies basis points (1% = 100 bps, 18% = 1800 bps) with round-half-up integer math.
 */
export function applyBasisPoints(amountPaise: Paise, basisPoints: number): Paise {
  assertSafePaise(amountPaise, 'applyBasisPoints');
  if (!Number.isInteger(basisPoints)) {
    throw new Error(`Basis points must be an integer, got ${basisPoints}`);
  }
  const numerator = BigInt(amountPaise) * BigInt(basisPoints);
  const half = numerator >= 0n ? 5000n : -5000n;
  const result = Number((numerator + half) / 10000n);
  return assertSafePaise(result, 'applyBasisPoints result');
}

/**
 * Multiplies integer unit rate in paise by integer quantity scaled by 1000 (milli-units)
 * so fractional quantities like 2.5 MT are represented cleanly as 2500.
 */
export function multiplyRateByMilliQty(ratePaise: Paise, milliQty: number): Paise {
  assertSafePaise(ratePaise, 'ratePaise');
  if (!Number.isInteger(milliQty) || milliQty < 0) {
    throw new Error(`milliQty must be a non-negative integer, got ${milliQty}`);
  }
  const numerator = BigInt(ratePaise) * BigInt(milliQty);
  const half = numerator >= 0n ? 500n : -500n;
  const result = Number((numerator + half) / 1000n);
  return assertSafePaise(result, 'multiplyRateByMilliQty result');
}

export interface JournalLineAmount {
  debitPaise: Paise;
  creditPaise: Paise;
}

export function validateBalancedJournalLines(lines: JournalLineAmount[]): {
  balanced: boolean;
  totalDebitPaise: Paise;
  totalCreditPaise: Paise;
} {
  if (lines.length === 0) {
    return { balanced: false, totalDebitPaise: 0, totalCreditPaise: 0 };
  }
  let totalDebitPaise = 0;
  let totalCreditPaise = 0;

  for (const line of lines) {
    const d = assertSafePaise(line.debitPaise, 'debitPaise');
    const c = assertSafePaise(line.creditPaise, 'creditPaise');
    if (d < 0 || c < 0) {
      throw new Error('Journal line debit and credit must be non-negative.');
    }
    if (d > 0 && c > 0) {
      throw new Error('A single journal line cannot contain both debit and credit greater than zero.');
    }
    totalDebitPaise = addPaise(totalDebitPaise, d);
    totalCreditPaise = addPaise(totalCreditPaise, c);
  }

  return {
    balanced: totalDebitPaise > 0 && totalDebitPaise === totalCreditPaise,
    totalDebitPaise,
    totalCreditPaise,
  };
}
