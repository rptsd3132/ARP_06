"use client"

import MuxPlayer from "@mux/mux-player-react"
import { useRef } from "react"
import { Card } from "@/components/ui/card"

interface VideoPlayerProps {
    playbackId?: string; // Mux Playback ID
    assetUrl?: string; // Fallback for direct MP4
    subjectId: string;
    title: string;
}

/**
 * Video player for a subject. Uses Mux when a playbackId exists, otherwise a
 * plain <video> element with assetUrl. Reports viewing events (played,
 * paused, completed, and a heartbeat every 10s) to /api/tracking.
 */
export function VideoPlayer({ playbackId, assetUrl, subjectId, title }: VideoPlayerProps) {
    // Time of the last heartbeat sent; a ref so updates don't trigger re-renders
    const lastUpdateRef = useRef<number>(0);

    // Fire-and-forget POST of an xAPI-style event; failures are logged, never thrown into the player
    const sendTracking = async (verb: string, time: number) => {
        try {
            await fetch('/api/tracking', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subjectId,
                    verb,
                    time,
                    timestamp: new Date().toISOString()
                })
            });
        } catch (e) {
            console.error("Tracking failed", e);
        }
    };

    const handleTimeUpdate = (e: Event) => {
        // @ts-expect-error Event target typing
        const currentTime = e.target?.currentTime;
        const now = Date.now();

        // timeupdate fires several times a second; throttle to one heartbeat per 10 seconds
        if (now - lastUpdateRef.current > 10000) {
            sendTracking('experienced', currentTime);
            lastUpdateRef.current = now;
        }
    };

    return (
        <Card className="overflow-hidden border-0 bg-black/90 shadow-2xl ring-1 ring-white/10">
            <div className="aspect-video w-full">
                {playbackId ? (
                    <MuxPlayer
                        streamType="on-demand"
                        playbackId={playbackId}
                        metadata={{
                            video_id: subjectId,
                            video_title: title,
                            viewer_user_id: "mock-user-123", // TODO: Real user
                        }}
                        primaryColor="#FFFFFF"
                        secondaryColor="#000000"
                        onTimeUpdate={handleTimeUpdate}
                        onPlay={() => sendTracking('played', 0)}
                        onPause={(e) => sendTracking('paused', e.timeStamp)} // NOTE: e.timeStamp is the event time, not the video position; read currentTime for accuracy
                        onEnded={() => sendTracking('completed', 0)}
                        className="h-full w-full"
                    />
                ) : (
                    /* Fallback for standard video if no Mux ID provided (e.g. initial seed) */
                    <video
                        controls
                        className="h-full w-full"
                        src={assetUrl}
                        onTimeUpdate={(e) => handleTimeUpdate(e.nativeEvent)}
                    >
                        Your browser does not support the video tag.
                    </video>
                )}
            </div>
        </Card>
    )
}
