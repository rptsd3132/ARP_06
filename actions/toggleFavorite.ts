'use server'

import dbConnect from "@/lib/mongodb"
import Enrollment from "@/models/Enrollment"
import { revalidatePath } from "next/cache"

/**
 * Server Action: marks a subject as favorite (or not) for the current user.
 *
 * Uses an upsert so the Enrollment document is created on first favorite,
 * even if the user has not started the subject yet. The unique
 * (user_id, subject_id) index on Enrollment guarantees one row per pair.
 * Revalidates "/" so the home page list reflects the new state.
 *
 * @param subjectId  Mongo ObjectId (as string) of the Subject
 * @param isFavorite New favorite state to store
 * @throws Error if the database write fails
 */
export async function toggleFavorite(subjectId: string, isFavorite: boolean) {
    await dbConnect();

    // TODO: replace with the authenticated user's ID once auth exists
    const mockUserId = '65d4c8f8e4b0f80000000001';

    try {
        // upsert: create the enrollment if missing; setDefaultsOnInsert applies schema defaults (progress 0, etc.)
        await Enrollment.findOneAndUpdate(
            { user_id: mockUserId, subject_id: subjectId },
            { $set: { is_favorite: isFavorite } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        revalidatePath('/');
    } catch (error) {
        console.error("Failed to toggle favorite:", error);
        throw new Error("Failed to update favorite status");
    }
}
