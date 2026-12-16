import dbConnect from "@/lib/mongodb"
import Subject from "@/models/Subject"
import "@/models/User" // Import to register User model
import Enrollment from "@/models/Enrollment"
import { SubjectCard } from "@/components/SubjectCard"
import { toggleFavorite } from "@/actions/toggleFavorite"
import { Button } from "@/components/ui/button"
import { SeedButton } from "@/components/SeedButton"

// Force dynamic rendering since we are using mock user ID and want fresh data
export const dynamic = 'force-dynamic';

/**
 * Loads every subject for the dashboard and shapes it into the props
 * SubjectCard expects (plain, serializable values only: ObjectIds become strings).
 * Performs 3 queries per subject (N+1); consider an aggregation if the list grows.
 */
async function getSubjects() {
  await dbConnect();
  // TODO: replace with the authenticated user's ID
  const mockUserId = '65d4c8f8e4b0f80000000001';

  // .lean() returns plain objects (faster, and safe to pass to client components)
  const subjects = await Subject.find({}).populate('teacher_id', 'name avatar_url').lean();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const enrichedSubjects = await Promise.all(subjects.map(async (subject: any) => {
    const enrollment = await Enrollment.findOne({
      user_id: mockUserId,
      subject_id: subject._id
    }).lean();

    const peerCount = await Enrollment.countDocuments({ subject_id: subject._id });

    const peers = await Enrollment.find({ subject_id: subject._id })
      .limit(3)
      .populate('user_id', 'avatar_url')
      .lean();

    return {
      id: subject._id.toString(),
      title: subject.title,
      description: subject.description || '',
      teacherName: subject.teacher_id?.name || 'Unknown',
      teacherAvatar: subject.teacher_id?.avatar_url,
      progress: enrollment ? enrollment.progress_percent : 0,
      isFavorite: enrollment ? enrollment.is_favorite : false,
      peerCount: peerCount,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      peerAvatars: peers.map((p: any) => p.user_id?.avatar_url || '/placeholder.png'),
    };
  }));

  return enrichedSubjects;
}

/** Home page (server component): grid of subject cards, or a seed prompt when the DB is empty. */
export default async function Dashboard() {
  const subjects = await getSubjects();

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 md:p-12">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Anti-Gravity Learning</h1>
          <p className="text-muted-foreground">Focus on learning, not navigation.</p>
        </div>
        {/* TODO: not wired up yet; should link to /admin */}
        <Button variant="outline">Admin View</Button>
      </header>

      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border rounded-lg border-dashed">
          <h3 className="text-lg font-semibold">No Subjects Found</h3>
          <p className="text-muted-foreground mb-4">Seed the database to see content.</p>
          <SeedButton />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              {...subject}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </main>
  )
}
