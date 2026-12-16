import mongoose, { Schema, Document } from 'mongoose';

/** An account in the system. `role` controls what the user can do (default: student). */
export interface IUser extends Document {
    name: string;
    email: string;
    avatar_url?: string;
    role: 'admin' | 'teacher' | 'student';
    createdAt: Date;
}

const UserSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true }, // unique index; used as the natural identity
    avatar_url: { type: String },
    role: { type: String, enum: ['admin', 'teacher', 'student'], default: 'student' },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
