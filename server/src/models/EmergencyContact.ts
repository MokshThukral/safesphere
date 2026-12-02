import mongoose, { Schema, Document } from 'mongoose';

export interface IEmergencyContact extends Document {
  name: string;
  type: 'police' | 'fire' | 'ambulance' | 'private';
  phone: string;
  address: string;
  distance?: string;
  available24x7: boolean;
  description: string;
  location?: { lat: number; lng: number };
}

const EmergencyContactSchema = new Schema<IEmergencyContact>(
  {
    name: { type: String, required: true },
    type: { type: String, required: true, enum: ['police', 'fire', 'ambulance', 'private'] },
    phone: { type: String, required: true },
    address: { type: String, default: '' },
    distance: { type: String },
    available24x7: { type: Boolean, default: false },
    description: { type: String, default: '' },
    location: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { timestamps: true }
);

export default mongoose.model<IEmergencyContact>('EmergencyContact', EmergencyContactSchema);
