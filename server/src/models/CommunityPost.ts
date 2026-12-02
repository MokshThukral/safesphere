import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IComment {
  authorId: Types.ObjectId;
  authorName: string;
  content: string;
  createdAt: Date;
}

export interface ICommunityPost extends Document {
  authorId: Types.ObjectId;
  authorName: string;
  authorAvatar?: string;
  content: string;
  category: 'all' | 'safety_tips' | 'events' | 'lost_found';
  incidentId?: Types.ObjectId;
  likes: number;
  likedBy: string[];
  shares: number;
  comments: IComment[];
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const CommunityPostSchema = new Schema<ICommunityPost>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    authorAvatar: { type: String },
    content: { type: String, required: true },
    category: { type: String, default: 'all', enum: ['all', 'safety_tips', 'events', 'lost_found'] },
    incidentId: { type: Schema.Types.ObjectId, ref: 'Incident' },
    likes: { type: Number, default: 0 },
    likedBy: [{ type: String }],
    shares: { type: Number, default: 0 },
    comments: [CommentSchema],
  },
  { timestamps: true }
);

export default mongoose.model<ICommunityPost>('CommunityPost', CommunityPostSchema);
