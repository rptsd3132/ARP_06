import mongoose, { Schema, Document } from 'mongoose';

/** A course/subject with an optional video, owned by a teacher (User). */
export interface ISubject extends Document {
    title: string;
    description?: string;
    video_url?: string; // Mux playback ID or asset ID
    teacher_id: mongoose.Types.ObjectId; // ref: User
}

const SubjectSchema: Schema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    video_url: { type: String },
    teacher_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export default mongoose.models.Subject || mongoose.model<ISubject>('Subject', SubjectSchema);
