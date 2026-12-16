import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

interface PeerAvatarStackProps {
    avatars: string[];
    count: number;
    className?: string;
}

/** Overlapping avatars of up to 3 peers, plus a "+N" badge for the rest of `count`. */
export function PeerAvatarStack({ avatars, count, className }: PeerAvatarStackProps) {
    const displayAvatars = avatars.slice(0, 3);
    const remaining = Math.max(0, count - 3);

    return (
        <div className={cn("flex items-center -space-x-2 overflow-hidden", className)}>
            {displayAvatars.map((src, i) => (
                <Avatar key={i} className="inline-block h-6 w-6 rounded-full ring-2 ring-background">
                    <AvatarImage src={src} />
                    <AvatarFallback>U</AvatarFallback>
                </Avatar>
            ))}
            {remaining > 0 && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-background bg-muted text-[10px] font-medium text-muted-foreground">
                    +{remaining}
                </div>
            )}
        </div>
    )
}
