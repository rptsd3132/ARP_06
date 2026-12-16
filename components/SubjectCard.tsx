"use client"

import { motion } from "framer-motion"
import { Heart, PlayCircle } from "lucide-react"
import { PeerAvatarStack } from "./PeerAvatarStack"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import Image from "next/image"

// Client-safe interface matching what we pass from server
interface SubjectCardProps {
    id: string;
    title: string;
    description: string;
    teacherName: string;
    teacherAvatar?: string;
    progress: number;
    isFavorite: boolean;
    peerCount: number;
    peerAvatars: string[];
    onToggleFavorite: (id: string, isFav: boolean) => Promise<void>;
}

/**
 * Card for one subject: teacher, description, progress bar, peer avatars and a
 * favorite toggle. The heart updates optimistically; the server action runs
 * afterwards (note: the UI is not rolled back if the action fails).
 */
export function SubjectCard({
    id,
    title,
    description,
    teacherName,
    teacherAvatar,
    progress,
    isFavorite: initialFav,
    peerCount,
    peerAvatars,
    onToggleFavorite
}: SubjectCardProps) {
    const [isFavorite, setIsFavorite] = useState(initialFav);

    const handleFavorite = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation(); // keep the click from bubbling to any parent handler
        const newState = !isFavorite;
        setIsFavorite(newState);
        await onToggleFavorite(id, newState);
    };

    return (
        <motion.div
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300 }}
        >
            <Card className="h-full overflow-hidden border-0 bg-white/50 shadow-sm backdrop-blur-md dark:bg-slate-950/50 hover:shadow-lg transition-shadow duration-300">
                <div className="relative h-32 bg-gradient-to-r from-blue-500 to-purple-500 p-4 flex items-start justify-end">
                    <motion.button
                        whileTap={{ scale: 0.8 }}
                        onClick={handleFavorite}
                        className="rounded-full bg-white/20 p-2 text-white backdrop-blur-sm hover:bg-white/30 transition-colors"
                        aria-label={isFavorite ? "Unfavorite" : "Favorite"}
                    >
                        <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-white"}`} />
                    </motion.button>
                </div>

                <CardHeader className="relative pb-2">
                    <div className="absolute -top-8 left-6 h-12 w-12 rounded-full border-4 border-background overflow-hidden relative">
                        <Image
                            src={teacherAvatar || "/placeholder-avatar.jpg"}
                            alt={teacherName}
                            fill
                            className="object-cover"
                        />
                    </div>
                    <div className="mt-4">
                        <CardTitle className="line-clamp-1">{title}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">by {teacherName}</p>
                    </div>
                </CardHeader>

                <CardContent className="pb-2">
                    <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
                        {description}
                    </p>
                    <div className="mt-4 flex items-center gap-2">
                        <Progress value={progress} className="h-2 flex-1" />
                        <span className="text-xs font-medium text-muted-foreground">{progress}%</span>
                    </div>
                </CardContent>

                <CardFooter className="flex items-center justify-between pt-2">
                    <PeerAvatarStack avatars={peerAvatars} count={peerCount} />
                    <Link href={`/subject/${id}`}>
                        <Button size="sm" variant="ghost" className="gap-2 text-primary hover:text-primary/80">
                            <PlayCircle className="h-4 w-4" />
                            Resume
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
        </motion.div>
    )
}
