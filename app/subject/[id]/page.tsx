import dbConnect from "@/lib/mongodb"
import Subject from "@/models/Subject"
import "@/models/User" // Import to register User model
import Enrollment from "@/models/Enrollment"
import { VideoPlayer } from "@/components/VideoPlayer"
import { PeerAvatarStack } from "@/components/PeerAvatarStack"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

interface PageProps {
    params: { id: string }
}

/**
 * Fetches one subject plus enrollment stats (total count and up to 5 peer avatars).
 * Returns null for a malformed or unknown id so the page can show "not found".
 */
async function getSubject(id: string) {
    await dbConnect();
    // Reject anything that is not a 24-char hex ObjectId before querying (avoids a CastError)
    if (!id.match(/^[0-9a-fA-F]{24}$/)) return null;

    const subject = await Subject.findById(id).populate('teacher_id').lean();
    if (!subject) return null;

    const peerCount = await Enrollment.countDocuments({ subject_id: subject._id });
    const peers = await Enrollment.find({ subject_id: subject._id })
        .limit(5)
        .populate('user_id', 'avatar_url')
        .lean();

    return {
        id: subject._id.toString(),
        title: subject.title,
        description: subject.description,
        videoUrl: subject.video_url,
        peerCount,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        peerAvatars: peers.map((p: any) => p.user_id?.avatar_url || '/placeholder.png')
    };
}

/** Subject detail page (server component): video player, description and peer activity. */
export default async function SubjectPage({ params }: PageProps) {
    const subject = await getSubject(params.id);

    if (!subject) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p>Subject not found</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="container mx-auto p-6 md:p-12">
                <Link href="/" className="mb-6 inline-flex items-center text-sm text-slate-400 hover:text-white">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Link>

                <div className="grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <VideoPlayer
                            subjectId={subject.id}
                            title={subject.title}
                            // Heuristic: a value containing '/' is treated as a file URL/path, otherwise as a Mux playback ID
                            playbackId={!subject.videoUrl?.includes('/') ? subject.videoUrl : undefined}
                            assetUrl={subject.videoUrl?.includes('/') ? subject.videoUrl : undefined}
                        />
                        <div className="mt-6">
                            <h1 className="text-3xl font-bold">{subject.title}</h1>
                            <p className="mt-2 text-slate-400">{subject.description}</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="rounded-lg bg-white/5 p-6 backdrop-blur">
                            {/* NOTE: the "Live" badge below is static; there is no real-time presence data yet */}
                            <h3 className="mb-4 font-semibold text-slate-200">Classroom Pulse</h3>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-slate-400">Currently active</span>
                                <span className="flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-500">
                                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                                    Live
                                </span>
                            </div>
                            <div className="mt-6">
                                <p className="mb-2 text-sm text-slate-400">Who&apos;s watching</p>
                                <PeerAvatarStack avatars={subject.peerAvatars} count={subject.peerCount} />
                                <p className="mt-2 text-xs text-slate-500">{subject.peerCount} students enrolled</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
