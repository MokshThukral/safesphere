import mongoose, { Schema, Document, Types } from 'mongoose';

export interface INotification extends Document {
  userId?: Types.ObjectId;
  type: 'incident' | 'alert' | 'update' | 'system';
  title: string;
  message: string;
  incidentId?: Types.ObjectId;
  severity?: string;
  isRead: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, required: true, enum: ['incident', 'alert', 'update', 'system'] },
    title: { type: String, required: true },
    message: { type: String, required: true },
    incidentId: { type: Schema.Types.ObjectId, ref: 'Incident' },
    severity: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<INotification>('Notification', NotificationSchema);
