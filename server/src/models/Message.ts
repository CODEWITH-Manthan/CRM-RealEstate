import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  MESSAGE_CHANNELS,
  MESSAGE_DELIVERY_STATUSES,
  MESSAGE_DIRECTIONS,
  type MessageChannel,
  type MessageDeliveryStatus,
  type MessageDirection,
} from '../utils/constants';

/**
 * Inbound/outbound channel message (WhatsApp first). `deliveryStatus` reflects provider-confirmed
 * status only; a sent message is never assumed delivered.
 */
export interface IMessage extends Document {
  leadId?: Types.ObjectId;
  customerId?: Types.ObjectId;
  channel: MessageChannel;
  direction: MessageDirection;
  body: string;
  templateName?: string;
  providerMessageId?: string;
  deliveryStatus: MessageDeliveryStatus;
  sentAt?: Date;
  receivedAt?: Date;
  createdBy?: Types.ObjectId;
  createdAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    channel: { type: String, enum: MESSAGE_CHANNELS, required: true },
    direction: { type: String, enum: MESSAGE_DIRECTIONS, required: true },
    body: { type: String, required: true },
    templateName: { type: String, trim: true },
    providerMessageId: { type: String, trim: true },
    deliveryStatus: { type: String, enum: MESSAGE_DELIVERY_STATUSES, default: 'queued' },
    sentAt: { type: Date },
    receivedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'messages' },
);

// Lead message timeline.
messageSchema.index({ leadId: 1, createdAt: -1 });
// Provider idempotency (duplicate inbound webhooks). Partial, not sparse: `channel` is always
// present, so a sparse compound index would still index rows without a provider id.
messageSchema.index(
  { channel: 1, providerMessageId: 1 },
  { unique: true, partialFilterExpression: { providerMessageId: { $type: 'string' } } },
);

export const Message = mongoose.model<IMessage>('Message', messageSchema);
