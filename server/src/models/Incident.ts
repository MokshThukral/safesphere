import mongoose, { Schema, Document, Types } from 'mongoose';

export const INCIDENT_TYPES = ['fire', 'theft', 'accident', 'medical', 'hazard', 'other'] as const;
export const SEVERITY_LEVELS = ['low', 'medium', 'high', 'critical'] as const;
export const STATUS_STAGES = ['active', 'resolved'] as const;

export interface IComment {
  authorId?: Types.ObjectId;
  authorName: string;
  message: string;
  timestamp: Date;
}

export interface IIncident extends Document {
  title: string;
  description: string;
  type: (typeof INCIDENT_TYPES)[number];
  severity: (typeof SEVERITY_LEVELS)[number];
  status: (typeof STATUS_STAGES)[number];
  location: {
    address: string;
    coordinates: { lat: number; lng: number };
  };
  images: string[];
  reportedBy: Types.ObjectId;
  reporterName: string;
  isAnonymous: boolean;
  peopleAlerted: number;
  comments: IComment[];
  respondingServices: string[];
  resolvedBy?: string;
  resolvedAt?: Date;
  reporterPhone?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User' },
    authorName: { type: String, default: 'User' },
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const IncidentSchema = new Schema<IIncident>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: { type: String, required: true, enum: INCIDENT_TYPES },
    severity: { type: String, required: true, enum: SEVERITY_LEVELS },
    status: { type: String, default: 'active', enum: STATUS_STAGES },
    location: {
      address: { type: String, default: 'Location not provided' },
      coordinates: {
        lat: { type: Number, default: 0 },
        lng: { type: Number, default: 0 },
      },
    },
    images: [{ type: String }],
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reporterName: { type: String, default: 'Anonymous' },
    isAnonymous: { type: Boolean, default: false },
    peopleAlerted: { type: Number, default: 0 },
    comments: [CommentSchema],
    respondingServices: [{ type: String }],
    resolvedBy: { type: String },
    resolvedAt: { type: Date },
    reporterPhone: { type: String },
  },
  { timestamps: true }
);

IncidentSchema.index({ type: 1, severity: 1, status: 1 });

export default mongoose.model<IIncident>('Incident', IncidentSchema);
