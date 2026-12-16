import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Subject from '@/models/Subject';
import Enrollment from '@/models/Enrollment';
import User from '@/models/User';

/**
 * GET /api/subjects
 * Lists all subjects with the teacher's name/avatar populated, enriched per
 * subject with the current user's progress and favorite flag, the total
 * number of enrolled peers, and up to 3 peer avatar URLs.
 * Note: this runs 3 queries per subject (N+1); consider aggregation if the list grows.
 */
export async function GET() {
    await dbConnect();

    // TODO: use the authenticated user instead of this hard-coded placeholder ObjectId
    const mockUserId = '65d4c8f8e4b0f80000000001';

    try {
        const subjects = await Subject.find({}).populate('teacher_id', 'name avatar_url');

        // Enrich subjects with enrollment data
        const enrichedSubjects = await Promise.all(subjects.map(async (subject) => {
            const enrollment = await Enrollment.findOne({
                user_id: mockUserId,
                subject_id: subject._id
            });

            const peerCount = await Enrollment.countDocuments({ subject_id: subject._id });

            // First 3 enrolled peers (not random) for the avatar stack
            const peers = await Enrollment.find({ subject_id: subject._id })
                .limit(3)
                .populate('user_id', 'avatar_url');

            return {
                ...subject.toObject(),
                progress: enrollment ? enrollment.progress_percent : 0,
                is_favorite: enrollment ? enrollment.is_favorite : false,
                peer_count: peerCount,
                peers: peers.map(p => p.user_id.avatar_url)
            };
        }));

        return NextResponse.json(enrichedSubjects);
    } catch {
        console.error('API Error');
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/**
 * POST /api/subjects
 * Body: { action: 'seed' } creates a demo student user (if absent) and a
 * sample subject. Development helper only; any other action returns an error.
 * Note: each call creates another subject; it is not idempotent.
 */
export async function POST(req: Request) {
    await dbConnect();
    try {
        const body = await req.json();
        // Dispatch on action; 'seed' is the only supported one for now
        if (body.action === 'seed') {
            // Create mock user
            let user = await User.findOne({ email: 'student@example.com' });
            if (!user) {
                user = await User.create({
                    name: 'Student User',
                    email: 'student@example.com',
                    role: 'student',
                    avatar_url: 'https://ui.shadcn.com/avatars/01.png'
                });
            }

            // Create Subject
            const subject = await Subject.create({
                title: 'Introduction to Anti-Gravity',
                description: 'Learn the basics of anti-gravity architecture.',
                teacher_id: user._id, // Self-taught for now
                video_url: 'files/big_buck_bunny_720p_surround.mp4' // Relative file path for now; later a Mux playback ID
            });

            return NextResponse.json({ success: true, subject });
        }
        return NextResponse.json({ error: 'Invalid action' });
    } catch {
        return NextResponse.json({ error: 'Error seeding' }, { status: 500 });
    }
}
