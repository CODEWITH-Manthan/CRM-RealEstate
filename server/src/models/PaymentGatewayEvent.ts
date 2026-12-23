import mongoose, { Schema, type Document } from 'mongoose';
import {
  GATEWAY_EVENT_PROCESSING_STATUSES,
  type GatewayEventProcessingStatus,
} from '../utils/constants';

/**
 * Log of payment-gateway webhook deliveries. Stores only what is needed for traceability:
 * a SHA-256 digest of the raw body, never the payload itself or any card data.
 */
export interface IPaymentGatewayEvent extends Document {
  provider: string;
  eventId?: string;
  eventType?: string;
  gatewayOrderId?: string;
  paymentReference?: string;
  signatureVerified: boolean;
  receivedAt: Date;
  processedAt?: Date;
  processingStatus: GatewayEventProcessingStatus;
  errorMessage?: string;
  payloadDigest: string;
}

const paymentGatewayEventSchema = new Schema<IPaymentGatewayEvent>(
  {
    provider: { type: String, required: true, trim: true },
    eventId: { type: String, trim: true },
    eventType: { type: String, trim: true },
    gatewayOrderId: { type: String, trim: true },
    paymentReference: { type: String, trim: true },
    signatureVerified: { type: Boolean, required: true },
    receivedAt: { type: Date, required: true, default: () => new Date() },
    processedAt: { type: Date },
    processingStatus: { type: String, enum: GATEWAY_EVENT_PROCESSING_STATUSES, default: 'received' },
    errorMessage: { type: String },
    payloadDigest: { type: String, required: true, match: /^[a-f0-9]{64}$/ },
  },
  { timestamps: true, collection: 'paymentgatewayevents' },
);

paymentGatewayEventSchema.pre('validate', function () {
  if (this.signatureVerified && !this.eventId) {
    this.invalidate('eventId', 'A verified gateway event requires eventId.');
  }
});

// Idempotency: each verified provider event is processed once. Unverified deliveries are logged
// but excluded, so a forged request cannot reserve a genuine event's id.
paymentGatewayEventSchema.index(
  { provider: 1, eventId: 1 },
  { unique: true, partialFilterExpression: { signatureVerified: true } },
);
paymentGatewayEventSchema.index({ gatewayOrderId: 1, receivedAt: -1 });

export const PaymentGatewayEvent = mongoose.model<IPaymentGatewayEvent>(
  'PaymentGatewayEvent',
  paymentGatewayEventSchema,
);
