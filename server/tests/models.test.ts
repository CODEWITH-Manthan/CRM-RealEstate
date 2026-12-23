import { Types, type Error as MongooseError, type Schema } from 'mongoose';
import { describe, expect, it } from 'vitest';
import {
  Customer,
  FinancialTransaction,
  Invoice,
  LeadActivity,
  Message,
  Milestone,
  PaymentGatewayEvent,
  Quotation,
} from '../src/models';

/** Runs schema validation plus pre('validate') hooks; needs no DB connection. */
async function validationErrors(doc: { validate: () => Promise<void> }): Promise<Record<string, unknown>> {
  try {
    await doc.validate();
    return {};
  } catch (err) {
    return (err as MongooseError.ValidationError).errors ?? {};
  }
}

function findIndex(schema: Schema, keys: Record<string, 1 | -1>) {
  return schema.indexes().find(([fields]) => JSON.stringify(fields) === JSON.stringify(keys));
}

const draftInvoice = () => ({
  invoiceType: 'milestone',
  financialYear: '2026-27',
  customerId: new Types.ObjectId(),
  supplyType: 'intra_state',
  subtotalPaise: 100000,
  grandTotalPaise: 118000,
  balanceDuePaise: 118000,
});

describe('Customer', () => {
  it('requires a 2-digit GST state code', async () => {
    const missing = await validationErrors(new Customer({ customerCode: 'CUS-0001', name: 'A', phone: '1' }));
    expect(missing).toHaveProperty('stateCode');
    const bad = await validationErrors(
      new Customer({ customerCode: 'CUS-0001', name: 'A', phone: '1', stateCode: 'MH' }),
    );
    expect(bad).toHaveProperty('stateCode');
  });

  it('rejects a GSTIN whose first two digits differ from stateCode', async () => {
    const base = { customerCode: 'CUS-0001', name: 'A', phone: '1', stateCode: '27' };
    expect(await validationErrors(new Customer({ ...base, gstin: '29ABCDE1234F1Z5' }))).toHaveProperty('gstin');
    expect(await validationErrors(new Customer({ ...base, gstin: '27ABCDE1234F1Z5' }))).toEqual({});
  });
});

describe('Invoice', () => {
  it('allows a draft with no number or dates', async () => {
    expect(await validationErrors(new Invoice(draftInvoice()))).toEqual({});
  });

  it('requires number, issue date and due date once posted', async () => {
    const errors = await validationErrors(new Invoice({ ...draftInvoice(), postingStatus: 'posted' }));
    expect(Object.keys(errors)).toEqual(expect.arrayContaining(['invoiceNumber', 'issueDate', 'dueDate']));
  });

  it('accepts an issued invoice with number and dates', async () => {
    const issued = new Invoice({
      ...draftInvoice(),
      invoiceNumber: 'INV/2026-27/0001',
      issueDate: new Date('2026-12-01'),
      dueDate: new Date('2026-12-15'),
      postingStatus: 'posted',
      status: 'approved',
    });
    expect(await validationErrors(issued)).toEqual({});
  });

  it('indexes invoiceNumber uniquely only where it is a string (drafts never collide)', () => {
    const idx = findIndex(Invoice.schema, { invoiceNumber: 1 });
    expect(idx?.[1]).toMatchObject({
      unique: true,
      partialFilterExpression: { invoiceNumber: { $type: 'string' } },
    });
  });
});

describe('Quotation', () => {
  it('stores line tax as taxRateBps with the [PLACEHOLDER] 18% default and quantityMilli', () => {
    const q = new Quotation({
      quotationNumber: 'QT/2026-27/0001',
      title: 'Villa',
      customerId: new Types.ObjectId(),
      supplyType: 'intra_state',
      lineItems: [{ description: 'Cement', quantityMilli: 1000, unit: 'bag', ratePaise: 40000 }],
    });
    expect(q.lineItems[0]?.taxRateBps).toBe(1800);
    expect(q.lineItems[0]?.isOptional).toBe(false);
    expect(Quotation.schema.path('lineItems.taxBasisPoints')).toBeUndefined();
    expect(Quotation.schema.path('lineItems.milliQty')).toBeUndefined();
  });

  it('requires a customer, title and supply type', async () => {
    const errors = await validationErrors(new Quotation({ quotationNumber: 'QT/2026-27/0001' }));
    expect(Object.keys(errors)).toEqual(expect.arrayContaining(['customerId', 'title', 'supplyType']));
  });
});

describe('FinancialTransaction gateway indexes', () => {
  it('only enforces gateway uniqueness once a reference/order id exists', () => {
    const ref = findIndex(FinancialTransaction.schema, { gatewayProvider: 1, gatewayReference: 1 });
    expect(ref?.[1]).toMatchObject({
      unique: true,
      partialFilterExpression: { gatewayReference: { $type: 'string' } },
    });
    expect(ref?.[1]).not.toHaveProperty('sparse');
    const order = findIndex(FinancialTransaction.schema, { gatewayProvider: 1, gatewayOrderId: 1 });
    expect(order?.[1]).toMatchObject({ unique: true });
  });

  it('defaults approvalStatus to not_required', () => {
    const t = new FinancialTransaction({});
    expect(t.approvalStatus).toBe('not_required');
  });
});

describe('PaymentGatewayEvent', () => {
  it('is unique per provider+eventId for verified events only', () => {
    const idx = findIndex(PaymentGatewayEvent.schema, { provider: 1, eventId: 1 });
    expect(idx?.[1]).toMatchObject({ unique: true, partialFilterExpression: { signatureVerified: true } });
  });

  it('requires eventId on verified events and a sha256 digest', async () => {
    const errors = await validationErrors(
      new PaymentGatewayEvent({ provider: 'mock', signatureVerified: true, payloadDigest: 'not-a-digest' }),
    );
    expect(Object.keys(errors)).toEqual(expect.arrayContaining(['eventId', 'payloadDigest']));
  });
});

describe('Message, Milestone, LeadActivity', () => {
  it('Message provider id is unique per channel only when present', () => {
    const idx = findIndex(Message.schema, { channel: 1, providerMessageId: 1 });
    expect(idx?.[1]).toMatchObject({
      unique: true,
      partialFilterExpression: { providerMessageId: { $type: 'string' } },
    });
  });

  it('Milestone is unique per project + sequence', () => {
    expect(findIndex(Milestone.schema, { projectId: 1, sequence: 1 })?.[1]).toMatchObject({ unique: true });
  });

  it('a scheduled follow-up requires dueAt', async () => {
    const errors = await validationErrors(
      new LeadActivity({
        leadId: new Types.ObjectId(),
        type: 'follow_up',
        followUpType: 'follow_up_call',
        title: 'Call back',
      }),
    );
    expect(errors).toHaveProperty('dueAt');
  });
});
