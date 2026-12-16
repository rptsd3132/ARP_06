import mongoose, { Schema, Document } from 'mongoose';

/** A user's relationship to a subject: progress and favorite state. One per (user, subject). */
export interface IEnrollment extends Document {
    user_id: mongoose.Types.ObjectId;
    subject_id: mongoose.Types.ObjectId;
    progress_percent: number; // 0-100
    is_favorite: boolean;
    last_accessed: Date; // last time the user opened the subject
}

const EnrollmentSchema: Schema = new Schema({
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subject_id: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    progress_percent: { type: Number, default: 0 },
    is_favorite: { type: Boolean, default: false },
    last_accessed: { type: Date, default: Date.now },
}, { timestamps: true });

// Compound index to ensure a user can only enroll once per subject
EnrollmentSchema.index({ user_id: 1, subject_id: 1 }, { unique: true });

export default mongoose.models.Enrollment || mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
