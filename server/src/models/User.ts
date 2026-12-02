import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  password: string;
  avatar?: string;
  address: string;
  location: { lat: number; lng: number };
  isVolunteer: boolean;
  volunteerSkills: string[];
  isAdmin: boolean;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    avatar: { type: String },
    address: { type: String, required: true },
    location: {
      lat: { type: Number, default: 28.7041 },
      lng: { type: Number, default: 77.1025 },
    },
    isVolunteer: { type: Boolean, default: false },
    volunteerSkills: [{ type: String, enum: ['doctor', 'nurse', 'firefighter', 'first_aid', 'counselor', 'driver', 'other'] }],
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
